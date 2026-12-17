/* ==========================================================================
   RANJANA RESIDENT — unit availability (fictional demonstration data)
   Status values: available | reserved | sold
   ========================================================================== */
(function (root) {
  'use strict';

  var units = [
    { id: 'A-01', houseId: 'grove',  block: 'Block A', code: 'A-01', status: 'available', price: 1250000000 },
    { id: 'A-02', houseId: 'grove',  block: 'Block A', code: 'A-02', status: 'reserved',  price: 1250000000 },
    { id: 'A-03', houseId: 'grove',  block: 'Block A', code: 'A-03', status: 'sold',      price: 1250000000 },
    { id: 'B-01', houseId: 'mist',   block: 'Block B', code: 'B-01', status: 'available', price: 1750000000 },
    { id: 'B-02', houseId: 'mist',   block: 'Block B', code: 'B-02', status: 'available', price: 1750000000 },
    { id: 'B-03', houseId: 'mist',   block: 'Block B', code: 'B-03', status: 'reserved',  price: 1750000000 },
    { id: 'C-01', houseId: 'summit', block: 'Block C', code: 'C-01', status: 'available', price: 2450000000 },
    { id: 'C-02', houseId: 'summit', block: 'Block C', code: 'C-02', status: 'sold',      price: 2450000000 }
  ];

  root.RR = root.RR || {};
  root.RR.units = units;
})(window);
