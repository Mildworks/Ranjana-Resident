/* ==========================================================================
   RANJANA RESIDENT — residence detail page
   Reads ?type=<slug>, renders the collection, floor plans, units and a
   pre-selected financing calculator. Falls back to The Grove.
   ========================================================================== */
(function (root) {
  'use strict';

  var RR = (root.RR = root.RR || {});

  function statusChip(status) {
    var s = RR.status[status] || { label: status, className: '' };
    return '<span class="status ' + s.className + '">' + RR.escape(s.label) + '</span>';
  }

  function imageTag(file, alt, className, sizes, eager) {
    return (
      '<img class="' + (className || '') + '"' +
      ' src="assets/images/' + file + '-900.jpg"' +
      ' srcset="assets/images/' + file + '-900.jpg 900w, assets/images/' + file + '-1800.jpg 1800w"' +
      ' sizes="' + sizes + '"' +
      ' width="1200" height="900"' +
      ' alt="' + RR.escape(alt) + '"' +
      (eager ? ' fetchpriority="high"' : ' loading="lazy"') +
      '>'
    );
  }

  function unitMini(unit, house) {
    var isAvailable = unit.status === 'available';
    var inner =
      '<span class="unit-mini__code"><strong>' + RR.escape(unit.code) + '</strong> <span class="caption">' + RR.escape(unit.block) + '</span></span>' +
      statusChip(unit.status);
    if (isAvailable) {
      return '<a class="unit-mini__item" href="reservation.html?type=' + encodeURIComponent(house.slug) +
        '&unit=' + encodeURIComponent(unit.code) + '">' + inner + '</a>';
    }
    return '<div class="unit-mini__item unit-mini__item--muted">' + inner + '</div>';
  }

  function unitCard(unit, house) {
    var isAvailable = unit.status === 'available';
    var action = isAvailable
      ? '<a class="btn btn--primary btn--sm btn--block" href="reservation.html?type=' + encodeURIComponent(house.slug) +
        '&unit=' + encodeURIComponent(unit.code) + '">Request this unit</a>'
      : '<span class="unit-card__action-note">' + (unit.status === 'reserved' ? 'Already reserved' : 'Not available') + '</span>';

    return (
      '<article class="unit-card' + (unit.status === 'sold' ? ' unit-card--muted' : '') + '">' +
        '<div class="unit-card__top">' +
          '<p class="unit-card__code">' + RR.escape(unit.code) + '</p>' +
          statusChip(unit.status) +
        '</div>' +
        '<p class="unit-card__meta">' + RR.escape(unit.block) + ' · ' + RR.escape(house.name) + '</p>' +
        '<p class="unit-card__price price">' + RR.money(unit.price) + '</p>' +
        '<p class="caption">Concept price · fictional unit data</p>' +
        action +
      '</article>'
    );
  }

  function plansFor(house) {
    if (house.id === 'grove') {
      return [{ src: 'assets/plans/the-grove-ground.svg', label: 'Ground floor', alt: 'Illustrative ground-floor plan of The Grove, showing living and dining, kitchen, two bedrooms, bathroom and a terrace.' }];
    }
    if (house.id === 'mist') {
      return [
        { src: 'assets/plans/the-mist-ground.svg', label: 'Ground floor', alt: 'Illustrative ground-floor plan of The Mist, showing entry hall and stair, kitchen and dining, guest room, bathroom and service yard.' },
        { src: 'assets/plans/the-mist-upper.svg', label: 'Upper floor', alt: 'Illustrative upper-floor plan of The Mist, showing the living and dining room, two bedrooms, bathroom, stair landing and a long balcony.' }
      ];
    }
    return [
      { src: 'assets/plans/the-summit-ground.svg', label: 'Ground floor', alt: 'Illustrative ground-floor plan of The Summit, showing living room, dining, kitchen and pantry, guest bedroom, bathroom, stair and covered terrace.' },
      { src: 'assets/plans/the-summit-upper.svg', label: 'Upper floor', alt: 'Illustrative upper-floor plan of The Summit, showing the family room, four bedrooms, two bathrooms and a stair landing.' }
    ];
  }

  function renderPlanTools(plans) {
    if (plans.length === 1) {
      return '<span class="tag">' + RR.escape(plans[0].label) + '</span>';
    }
    return (
      '<div class="level-tabs" role="tablist" aria-label="Floor plan level">' +
        plans.map(function (plan, i) {
          return '<button class="level-tab" type="button" role="tab" id="plan-tab-' + i + '" aria-selected="' + (i === 0) +
            '" aria-controls="plan-panel" data-plan-src="' + plan.src + '" data-plan-label="' + RR.escape(plan.label) +
            '" data-plan-alt="' + RR.escape(plan.alt) + '">' + RR.escape(plan.label) + '</button>';
        }).join('') +
      '</div>'
    );
  }

  function render(house) {
    var plans = plansFor(house);
    var units = RR.unitsFor(house.id);
    var available = units.filter(function (u) { return u.status === 'available'; });
    var hero = house.images[0];

    var specItems = [
      [house.landArea + ' m²', 'Land area'],
      [house.buildingArea + ' m²', 'Building area'],
      [String(house.bedrooms), 'Bedrooms'],
      [String(house.bathrooms), 'Bathrooms']
    ];

    var specTable = [
      ['Land area (LT)', RR.area(house.landArea) + ' · concept'],
      ['Building area (LB)', RR.area(house.buildingArea) + ' · concept'],
      ['Floors', house.floors === 1 ? 'Single storey' : 'Two storeys'],
      ['Bedrooms', String(house.bedrooms)],
      ['Bathrooms', String(house.bathrooms)],
      ['Living & dining', house.livingDining],
      ['Kitchen', house.kitchen],
      ['Parking', house.parking],
      ['Ceiling', house.ceiling]
    ];

    return (
      /* Hero */
      '<section class="detail-hero">' +
        '<div class="detail-hero__bg">' + imageTag(hero.file, hero.alt, '', '100vw', true) + '</div>' +
        '<div class="detail-hero__scrim" aria-hidden="true"></div>' +
        '<div class="shell shell--wide detail-hero__body">' +
          '<div>' +
            '<nav class="page-head__crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="residences.html">Residences</a><span aria-hidden="true">/</span><span aria-current="page">' + RR.escape(house.name) + '</span></nav>' +
            '<p class="eyebrow eyebrow--on-dark">Collection ' + house.collectionIndex + ' <span class="eyebrow__index">· ' + RR.escape(house.category) + '</span></p>' +
            '<h1 class="detail-hero__title">' + RR.escape(house.name) + '</h1>' +
            '<div class="detail-hero__meta">' +
              '<span>' + house.landArea + ' m² land</span>' +
              '<span>' + house.buildingArea + ' m² building</span>' +
              '<span>' + house.bedrooms + ' bedrooms</span>' +
              '<span>' + house.bathrooms + ' bathrooms</span>' +
              '<span>' + (house.floors === 1 ? 'Single storey' : 'Two storeys') + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="detail-hero__price">' +
            '<span>Concept price</span>' +
            '<p class="price">' + RR.money(house.price) + '</p>' +
            '<span>' + available.length + ' of ' + units.length + ' units available</span>' +
          '</div>' +
        '</div>' +
      '</section>' +

      /* Sticky section nav */
      '<div class="detail-nav" data-detail-nav>' +
        '<div class="shell shell--wide detail-nav__inner">' +
          '<nav class="detail-nav__links" aria-label="On this page">' +
            '<a href="#overview" data-detail-link="overview">Overview</a>' +
            '<a href="#gallery" data-detail-link="gallery">Gallery</a>' +
            '<a href="#specification" data-detail-link="specification">Specification</a>' +
            '<a href="#plans" data-detail-link="plans">Floor plan</a>' +
            '<a href="#units" data-detail-link="units">Units</a>' +
            '<a href="#financing" data-detail-link="financing">Financing</a>' +
          '</nav>' +
          '<a class="btn btn--primary btn--sm detail-nav__cta" href="reservation.html?type=' + encodeURIComponent(house.slug) + '">Request a reservation</a>' +
        '</div>' +
      '</div>' +

      /* Overview */
      '<section class="section" id="overview">' +
        '<div class="shell">' +
          '<div class="split">' +
            '<div class="stack-lg">' +
              '<div class="stack-sm" data-reveal>' +
                '<p class="eyebrow"><span class="eyebrow__index">01</span> ' + RR.escape(house.tagline) + '</p>' +
                '<h2 class="section-title">' + RR.escape(house.summary) + '</h2>' +
              '</div>' +
              '<div class="prose" data-reveal data-reveal-delay="100">' +
                '<p>' + RR.escape(house.intro) + '</p>' +
                '<p>' + RR.escape(house.approach) + '</p>' +
              '</div>' +
              '<div class="spec-list" data-reveal>' +
                specItems.map(function (item) {
                  return '<div class="spec-list__item"><p class="spec-list__value">' + item[0] + '</p><p class="spec-list__label">' + item[1] + '</p></div>';
                }).join('') +
              '</div>' +
              '<dl class="ledger" data-reveal>' +
                '<div><dt>Living & dining</dt><dd>' + RR.escape(house.livingDining) + '</dd></div>' +
                '<div><dt>Kitchen</dt><dd>' + RR.escape(house.kitchen) + '</dd></div>' +
                '<div><dt>Parking</dt><dd>' + RR.escape(house.parking) + '</dd></div>' +
                '<div><dt>Ceiling</dt><dd>' + RR.escape(house.ceiling) + '</dd></div>' +
              '</dl>' +
            '</div>' +
            '<aside class="split__aside">' +
              '<div class="sticky-cta">' +
                '<p class="eyebrow">The collection</p>' +
                '<p class="price price--xl">' + RR.money(house.price) + '</p>' +
                '<p class="caption">Concept price · fictional data. Includes land and building as described, not a property offer.</p>' +
                '<div class="unit-mini">' +
                  '<p class="field__label">Units of this type</p>' +
                  units.map(function (u) { return unitMini(u, house); }).join('') +
                '</div>' +
                '<a class="btn btn--primary btn--block" href="reservation.html?type=' + encodeURIComponent(house.slug) + '">Request a reservation' +
                  ' <svg class="btn__arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.5 8h10.5M9 3.5 13.5 8 9 12.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
                '</a>' +
                '<a class="link-quiet" href="availability.html?type=' + encodeURIComponent(house.id) + '">See unit availability</a>' +
              '</div>' +
            '</aside>' +
          '</div>' +
        '</div>' +
      '</section>' +

      /* Gallery */
      '<section class="section section--tight section--warm" id="gallery">' +
        '<div class="shell">' +
          '<div class="collections-head">' +
            '<div class="stack-sm" data-reveal>' +
              '<p class="eyebrow"><span class="eyebrow__index">02</span> Gallery</p>' +
              '<h2 class="section-title" id="gallery-title">In and around the house.</h2>' +
            '</div>' +
            '<p class="caption measure-sm" data-reveal>Architectural reference and illustrative interior images. These photographs do not depict a completed Ranjana Resident building.</p>' +
          '</div>' +
          '<div class="gallery">' +
            house.images.map(function (img, i) {
              var sizeClass = i === 0 || i === 3 ? 'gallery__item gallery__item--wide' : 'gallery__item gallery__item--narrow';
              return (
                '<figure class="' + sizeClass + '" data-reveal data-reveal-delay="' + (i * 90) + '">' +
                  '<div class="media media--grade">' +
                    imageTag(img.file, img.alt, 'is-zoom', '(max-width: 760px) 92vw, 50vw') +
                    '<span class="media__label">' + RR.escape(img.label) + '</span>' +
                  '</div>' +
                  '<figcaption class="media__caption"><span>' + RR.escape(img.alt) + '</span></figcaption>' +
                '</figure>'
              );
            }).join('') +
          '</div>' +
        '</div>' +
      '</section>' +

      /* Specification */
      '<section class="section" id="specification">' +
        '<div class="shell">' +
          '<div class="split split--reverse">' +
            '<div class="stack-lg">' +
              '<div class="stack-sm" data-reveal>' +
                '<p class="eyebrow"><span class="eyebrow__index">03</span> Specification</p>' +
                '<h2 class="section-title" id="spec-title">Measured in quiet details.</h2>' +
                '<p class="lede">A concept specification, drawn from the fictional dimensions of the collection. Not a construction drawing or a final schedule of finishes.</p>' +
              '</div>' +
              '<dl class="spec-table" data-reveal>' +
                specTable.map(function (row) {
                  return '<div><dt>' + RR.escape(row[0]) + '</dt><dd>' + RR.escape(row[1]) + '</dd></div>';
                }).join('') +
              '</dl>' +
              '<p class="caption" data-reveal>Areas are approximate concept areas. Dimensions, materials and inclusions are illustrative and subject to change.</p>' +
            '</div>' +
            '<div class="stack-lg">' +
              '<div class="stack-sm" data-reveal>' +
                '<h3 class="sub-title">Materials &amp; finishes</h3>' +
                '<dl class="ledger">' +
                  house.materials.map(function (m) {
                    return '<div><dt>' + RR.escape(m.name) + '</dt><dd>' + RR.escape(m.detail) + '</dd></div>';
                  }).join('') +
                '</dl>' +
              '</div>' +
              '<div class="stack-sm" data-reveal data-reveal-delay="120">' +
                '<h3 class="sub-title">What the concept includes</h3>' +
                '<ul class="feature-list">' +
                  house.features.map(function (f) {
                    return '<li>' + RR.escape(f) + '</li>';
                  }).join('') +
                '</ul>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      /* Floor plans */
      '<section class="section section--cool" id="plans">' +
        '<div class="shell">' +
          '<div class="collections-head">' +
            '<div class="stack-sm" data-reveal>' +
              '<p class="eyebrow"><span class="eyebrow__index">04</span> Floor plan</p>' +
              '<h2 class="section-title" id="plans-title">Drawn to the view.</h2>' +
            '</div>' +
            '<p class="lede measure-sm" data-reveal>An original illustration of how the rooms relate. Furniture is shown for scale only.</p>' +
          '</div>' +
          '<div class="plan" data-reveal>' +
            '<div class="plan__tools">' +
              renderPlanTools(plans) +
              '<span class="caption">' + RR.escape(house.plan.note) + '</span>' +
            '</div>' +
            '<div class="plan__frame" id="plan-panel" role="tabpanel" aria-labelledby="plan-tab-0">' +
              '<img data-plan-img src="' + plans[0].src + '" alt="' + RR.escape(plans[0].alt) + '" width="1000" height="720" loading="lazy">' +
              '<p class="plan__caption" data-plan-caption><strong>Illustrative floor plan — not a construction drawing.</strong> ' + RR.escape(plans[0].label) + ' · ' + RR.escape(house.plan.note) + '</p>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      /* Units */
      '<section class="section" id="units">' +
        '<div class="shell">' +
          '<div class="collections-head">' +
            '<div class="stack-sm" data-reveal>' +
              '<p class="eyebrow"><span class="eyebrow__index">05</span> Availability</p>' +
              '<h2 class="section-title" id="units-title">Units in this collection.</h2>' +
            '</div>' +
            '<p class="lede measure-sm" data-reveal>Availability is fictional and static. Only an Available unit can begin a reservation request.</p>' +
          '</div>' +
          '<div class="unit-cards">' +
            units.map(function (u) { return unitCard(u, house); }).join('') +
          '</div>' +
          '<div class="flex flex-wrap items-center justify-between gap-5 mt-10">' +
            '<a class="link-quiet" href="availability.html?type=' + encodeURIComponent(house.id) + '">See the full availability list' +
              ' <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.5 8h10.5M9 3.5 13.5 8 9 12.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
            '</a>' +
            '<p class="caption">Status shown for demonstration only and not updated in real time.</p>' +
          '</div>' +
        '</div>' +
      '</section>' +

      /* Financing */
      '<section class="section section--dark" id="financing">' +
        '<div class="shell">' +
          '<div class="collections-head">' +
            '<div class="stack-sm" data-reveal>' +
              '<p class="eyebrow eyebrow--on-dark"><span class="eyebrow__index">06</span> Financing</p>' +
              '<h2 class="section-title" id="financing-title">Plan your home financing.</h2>' +
            '</div>' +
            '<p class="lede on-dark measure-sm" data-reveal>An illustrative monthly estimate for ' + RR.escape(house.name) + '. Move the down payment and tenor to see how the figure responds.</p>' +
          '</div>' +
          '<div data-calculator data-calc-mount data-house="' + house.id + '" data-key="detail"></div>' +
          '<p class="disclaimer disclaimer--dark mt-8">Estimate only, using the annuity formula with a fixed monthly rate. Not a bank offer, not a guarantee of approval, and not inclusive of notary fees, taxes, insurance, provision, administration, appraisal or other costs. See <a href="financing.html" class="underline underline-offset-2">the financing page</a> for assumptions.</p>' +
        '</div>' +
      '</section>' +

      /* Closing */
      '<section class="section section--tight">' +
        '<div class="shell">' +
          '<div class="detail-cta">' +
            '<div class="stack-sm">' +
              '<p class="eyebrow">Next step</p>' +
              '<h2 class="section-title section-title--sm">Come and see where the day begins.</h2>' +
              '<p class="lede">Tell us which unit you have in mind. We will prepare an email draft for you to review and send in your own email app — nothing is reserved until we reply.</p>' +
            '</div>' +
            '<div class="flex flex-wrap items-center gap-5">' +
              '<a class="btn btn--primary btn--lg" href="reservation.html?type=' + encodeURIComponent(house.slug) + '">Request a reservation' +
                ' <svg class="btn__arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.5 8h10.5M9 3.5 13.5 8 9 12.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
              '</a>' +
              '<a class="link-quiet" href="contact.html">Ask a question</a>' +
            '</div>' +
          '</div>' +
          '<p class="disclaimer mt-10">Ranjana Resident is a fictional demonstration project. ' + RR.escape(house.name) + ' is one of three concept collections; prices, dimensions, finishes and unit statuses are dummy data, not a property offer. Photography is licensed reference imagery and does not depict a completed Ranjana building. Floor plans are original illustrations, not construction drawings. See <a href="assets/IMAGE-CREDITS.md" class="underline underline-offset-2">image credits</a>.</p>' +
        '</div>' +
      '</section>'
    );
  }

  function initPlanTabs(scope) {
    var tabs = RR.qsa('[data-plan-src]', scope);
    if (!tabs.length) return;
    var img = RR.qs('[data-plan-img]', scope);
    var caption = RR.qs('[data-plan-caption]', scope);
    var panel = RR.qs('#plan-panel', scope);

    function select(tab) {
      tabs.forEach(function (t) {
        t.setAttribute('aria-selected', String(t === tab));
      });
      img.src = tab.getAttribute('data-plan-src');
      img.alt = tab.getAttribute('data-plan-alt');
      if (panel) panel.setAttribute('aria-labelledby', tab.id);
      if (caption) {
        caption.innerHTML = '<strong>Illustrative floor plan — not a construction drawing.</strong> ' +
          RR.escape(tab.getAttribute('data-plan-label'));
      }
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab); });
      tab.addEventListener('keydown', function (event) {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        var next = (i + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
        tabs[next].focus();
        select(tabs[next]);
      });
    });
  }

  function initScrollSpy(scope) {
    if (!('IntersectionObserver' in root)) return;
    var links = RR.qsa('[data-detail-link]', scope);
    if (!links.length) return;
    var sections = links.map(function (link) {
      return document.getElementById(link.getAttribute('data-detail-link'));
    }).filter(Boolean);

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (link) {
            link.classList.toggle('is-active', link.getAttribute('data-detail-link') === entry.target.id);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach(function (section) { observer.observe(section); });
  }

  function init() {
    var mount = RR.qs('[data-detail-root]');
    if (!mount || !RR.houses.length) return;

    var slug = RR.param('type');
    var house = RR.houseBySlug(slug) || RR.houses[0];

    document.title = house.name + ' — ' + house.category + ' residence | Ranjana Resident';
    var desc = RR.qs('meta[name="description"]');
    if (desc) {
      desc.setAttribute('content', house.name + ' is the ' + house.category.toLowerCase() +
        ' collection at Ranjana Resident, a fictional Puncak residence concept: ' + house.buildingArea +
        ' m² building, ' + house.bedrooms + ' bedrooms, from ' + RR.money(house.price) + '.');
    }
    var canonical = RR.qs('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', 'https://ranjana-resident.example/residence-detail.html?type=' + house.slug);

    var staticH1 = RR.qs('[data-static-h1]');
    if (staticH1) staticH1.remove();

    mount.innerHTML = render(house);
    initPlanTabs(mount);
    initScrollSpy(mount);
    if (RR.initReveals) RR.initReveals(mount);
    RR.mortgage && RR.mortgage.mountAll(document);
  }

  RR.residences = { init: init };
})(window);
