const money = value => new Intl.NumberFormat('ru-RU', {maximumFractionDigits:0}).format(value/100);

fetch('order.json').then(response => {
  if (!response.ok) throw new Error('Не удалось загрузить заявку');
  return response.json();
}).then(order => {
  document.querySelector('#total').innerHTML = `${money(order.totalKopecks)} <small>₽</small>`;
  document.querySelector('#items-list').innerHTML = order.items.map(item => {
    if (item.status === 'pending') return `<article class="item item-wait"><div class="item-source">${item.clientName}</div><div class="item-supplier"><span class="wait-chip">Ожидает подбора</span><small>Уточняем наличие и цену</small></div><div class="item-qty">${item.quantity} <small>${item.unit}</small></div><div class="item-cost"><strong>—</strong><small>Пока без цены</small></div></article>`;
    return `<article class="item"><div class="item-source">${item.clientName}</div><div class="item-supplier"><b>${item.supplierName}</b><small>${item.supplierSku} · отгрузка ${item.shippingEta}</small></div><div class="item-qty">${item.quantity} <small>${item.unit}</small></div><div class="item-cost"><strong>${money(item.lineTotalKopecks)} ₽</strong><small>${money(item.unitPriceKopecks)} ₽ / ${item.unit}</small></div></article>`;
  }).join('');
}).catch(error => { document.querySelector('#items-list').innerHTML = `<p role="alert">${error.message}</p>`; });

const progress = {
  matching: {status:'Подбираем товары', explainer:'Подбираем товары у поставщиков. Когда завершится подбор, подготовим предварительное предложение.', active:1},
  ready: {status:'Предварительное предложение готово', explainer:'Расчёт готов по 9 подобранным позициям. Последнюю позицию ещё уточняем, поэтому сумма может измениться.', active:2},
  shipping: {status:'Демо: отгрузка 9 позиций', explainer:'В этом демонстрационном сценарии оплату по оценённым позициям подтвердили. Поставщики готовят их к отправке; последняя позиция остаётся в подборе.', active:3}
};

document.querySelector('#stage').addEventListener('change', event => {
  const state = progress[event.target.value];
  document.querySelector('#status-label').textContent = state.status;
  document.querySelector('#stage-explainer').textContent = state.explainer;
  const labels = [
    ['Заявка получена','18 декабря'],
    ['Подбор товаров', event.target.value === 'matching' ? '9 из 10 подобрано' : '9 подобрано · 1 уточняем'],
    [event.target.value === 'ready' ? 'Предварительный расчёт' : 'Предложение', event.target.value === 'matching' ? 'После подбора' : 'По 9 позициям'],
    [event.target.value === 'shipping' ? 'Отгрузка 9 позиций' : 'Отгрузка', event.target.value === 'shipping' ? 'Оплачено · демо' : 'После оплаты']
  ];
  document.querySelector('#steps').innerHTML = labels.map((step, index) => `${index ? `<span class="connector ${index <= state.active ? 'done' : ''}"></span>` : ''}<div class="step ${index < state.active ? 'done' : index === state.active ? 'current' : ''}"><span class="step-icon">${index < state.active ? '✓' : index + 1}</span><div><b>${step[0]}</b><small>${step[1]}</small></div></div>`).join('');
  const note = event.target.value === 'matching'
    ? '<b>Покупателю пока ничего делать не нужно.</b> Мы уточняем последнюю позицию. Оплата будет отдельным этапом после согласования предложения.'
    : event.target.value === 'ready'
      ? '<b>Предварительный расчёт готов по 9 позициям.</b> Одна позиция ещё в подборе; дождитесь её оценки, после этого сумма и счёт будут обновлены.'
      : '<b>Оплата подтверждена только в демо-сценарии.</b> Девять оценённых позиций готовят к отгрузке; одна остаётся неподобранной.';
  document.querySelector('.progress-note').innerHTML = `<span class="info-icon">i</span><span>${note}</span>`;
});
