(function (root) {
  'use strict';

  var RR = (root.RR = root.RR || {});

  function statusClass(status) {
    return 'status ' + (RR.status[status] ? RR.status[status].className : '');
  }

  function statusLabel(status) {
    return RR.status[status] ? RR.status[status].label : status;
  }

  function unitRow(unit) {
    var house = RR.houseById(unit.houseId);
    var isAvailable = unit.status === 'available';
    var rowClass = 'unit-row' + (unit.status === 'sold' ? ' unit-row--sold' : '');

    var action;
    if (isAvailable) {
      action =
        '<a class="btn btn--outline btn--sm unit-row__action" href="reservation.html?type=' +
        encodeURIComponent(house.slug) + '&unit=' + encodeURIComponent(unit.code) + '">Request unit</a>';
    } else if (unit.status === 'reserved') {
      action = '<span class="unit-row__hint">Already reserved</span>';
    } else {
      action = '<span class="unit-row__hint">Not available</span>';
    }

    return (
      '<div class="' + rowClass + '" data-unit-row data-status="' + unit.status + '" data-house="' + unit.houseId + '">' +
        '<span class="unit-row__code">' + RR.escape(unit.code) + '</span>' +
        '<span class="unit-row__type"><strong>' + RR.escape(house.name) + '</strong><br><span class="text-[0.7rem] text-[var(--ink-faint)]">' + RR.escape(house.category) + ' · ' + RR.escape(unit.block) + '</span></span>' +
        '<span class="unit-row__type num">' + house.landArea + ' / ' + house.buildingArea + ' m²</span>' +
        '<span class="unit-row__type num">' + house.bedrooms + ' bd · ' + house.bathrooms + ' ba</span>' +
        '<span class="' + statusClass(unit.status) + '">' + statusLabel(unit.status) + '</span>' +
        action +
      '</div>'
    );
  }

  function render(filter) {
    var list = RR.qs('[data-unit-list]');
    if (!list) return;
    var units = RR.units.filter(function (u) {
      return filter === 'all' || u.houseId === filter;
    });

    var head =
      '<div class="unit-row unit-row--head" aria-hidden="true">' +
        '<span>Unit</span><span>Residence</span><span>Land / building</span><span>Bed / bath</span><span>Status</span><span class="text-right">Action</span>' +
      '</div>';

    list.innerHTML = head + units.map(unitRow).join('');

    var count = RR.qs('[data-unit-count]');
    if (count) {
      count.textContent = units.length + (units.length === 1 ? ' unit' : ' units');
    }

    var live = RR.qs('[data-unit-live]');
    if (live) {
      var available = units.filter(function (u) { return u.status === 'available'; }).length;
      live.textContent = units.length + ' units shown, ' + available + ' available to request.';
    }
  }

  function setFilter(filter) {
    RR.qsa('[data-unit-filter]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-unit-filter') === filter));
    });
    render(filter);

    var url = new URL(window.location.href);
    if (filter === 'all') url.searchParams.delete('type');
    else url.searchParams.set('type', filter);
    try {
      window.history.replaceState({}, '', url);
    } catch (err) {
      /* file:// may refuse history updates; filtering still works. */
    }
  }

  function init() {
    var list = RR.qs('[data-unit-list]');
    if (!list) return;

    var requested = RR.param('type');
    var valid = requested === 'grove' || requested === 'mist' || requested === 'summit';
    setFilter(valid ? requested : 'all');

    RR.qsa('[data-unit-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setFilter(btn.getAttribute('data-unit-filter'));
      });
    });

    var reset = RR.qs('[data-unit-reset]');
    if (reset) reset.addEventListener('click', function () { setFilter('all'); });
  }

  RR.availability = { init: init, render: render };
})(window);
