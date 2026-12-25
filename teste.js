// node teste.js  (testa as contas da tela com dados inventados; não usa internet)
const assert = require('assert'), fs = require('fs');
const codigo = fs.readFileSync(__dirname + '/index.html', 'utf8').split('<script>')[1].split('// ---------- dados')[0];
let agora = '2026-12-31T23:30';
class Dia extends Date { constructor(...a) { super(...(a.length ? a : [agora])); } }
const t = new Function('localStorage', 'Date', codigo + '; return { lerFone, lerValor, daqui, paraHoje, quando, resumo, reais, E };')({ getItem() {} }, Dia);

for (const s of ['41 98888-7777', '+55 (41) 98888-7777', '041988887777', '5541988887777', '4188887777', '\u202a+55 41 98888\u20117777\u202c']) assert.equal(t.lerFone(s), '41988887777', s);
assert.equal(t.lerFone('(41) 3000-0001'), '4130000001'); assert.equal(t.lerFone('55 99999-8888'), '55999998888'); assert.equal(t.lerFone('+55 55 99999-8888'), '55999998888');
for (const s of ['', '98888-7777', '10 98888-7777', '41 98888-77', '41 98888-7777 41 98888-6666', 'ligar 41 98888-7777']) assert.equal(t.lerFone(s), null, s);

for (const [s, v] of [['1.750,00', 1750], ['R$ 1.750', 1750], ['1750', 1750], ['1.234.567,89', 1234567.89], ['640.50', 640.5], ['0,5', 0.5]]) assert.equal(t.lerValor(s), v, s);
for (const s of ['', 'abc', '2.2', '1,750.00', '-5', '1.2.3', '10,555']) assert.equal(t.lerValor(s), null, s);
assert.equal(t.lerValor(t.reais(1750.5)), 1750.5);

// 23h30 do último dia do ano: em UTC já seria outro dia
assert.equal(t.daqui(0), '2026-12-31'); assert.equal(t.daqui(1), '2027-01-01'); assert.equal(t.daqui(7), '2027-01-07');
const c = (contato, status = 'chamei') => ({ contato, status });
assert(t.paraHoje(c('2026-12-31')) && t.paraHoje(c('2026-12-01')) && !t.paraHoje(c('2027-01-01')) && !t.paraHoje(c()) && !t.paraHoje(c('2026-12-01', 'novo')));
assert.equal(t.quando('2026-12-30'), 'Contato atrasado há 1 dia'); assert.equal(t.quando('2026-12-28'), 'Contato atrasado há 3 dias'); assert.equal(t.quando('2026-12-31'), 'Falar hoje'); assert.equal(t.quando('2027-01-01'), 'Próximo contato em 01/01/2027');

t.E.ofertas = { a: ['Oferta A', 100] };
const f = (status, valor, desde = '2026-12-10') => ({ status, valor, desde }), ls = [f('proposta', 300.1), f('proposta'), f('chamei', 999), f('fechei', 50.2), f('fechei', 0.1), f('fechei'), f('fechei', 70, '2026-11-30'), f('fechei', 70, '2025-12-10')];
assert.deepEqual(t.resumo(ls), { negociando: 400.1, fechado: 50.3, semValor: 1 });
agora = '2027-01-01T00:10'; assert.deepEqual(t.resumo(ls), { negociando: 400.1, fechado: 0, semValor: 0 });
console.log('tudo ok');
