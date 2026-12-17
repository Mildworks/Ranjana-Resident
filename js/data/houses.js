/* ==========================================================================
   RANJANA RESIDENT — house collection data (fictional demonstration data)
   Loaded as a classic script so the site also works from the file system.
   ========================================================================== */
(function (root) {
  'use strict';

  var houses = [
    {
      id: 'grove',
      slug: 'the-grove',
      name: 'The Grove',
      category: 'Standard',
      collectionIndex: '01',
      tagline: 'A quiet beginning',
      price: 1250000000,
      landArea: 90,
      buildingArea: 60,
      floors: 1,
      bedrooms: 2,
      bathrooms: 1,
      livingDining: '4.6 × 5.2 m',
      kitchen: '2.4 × 3.0 m',
      parking: '1 car, open carport',
      ceiling: '3.2 m living, exposed timber',
      summary:
        'A single-storey home arranged around one continuous room. Compact in plan, generous in feeling — the kind of house that asks very little and gives back a great deal.',
      intro:
        'The Grove is the smallest of the three collections and the most direct. Living, dining and kitchen share a single volume beneath an exposed timber ceiling, with bedrooms held quietly to one side. Deep eaves and a screened terrace extend the room into the garden.',
      approach:
        'The plan is deliberately simple: one clear threshold, one shared room, one private wing. Materials are left close to their natural state — oiled timber, honed stone, painted concrete — so the house settles into its surroundings rather than competing with them.',
      materials: [
        { name: 'Structure', detail: 'Reinforced concrete frame with exposed timber ceiling' },
        { name: 'Walls', detail: 'Lime-washed masonry, oiled teak screens' },
        { name: 'Floors', detail: 'Honed local stone, warm oak in bedrooms' },
        { name: 'Glazing', detail: 'Full-height sliding glass to terrace' }
      ],
      features: [
        'Single-storey plan with no internal steps',
        'Living, dining and kitchen in one continuous volume',
        'Screened terrace beneath deep eaves',
        'Cross ventilation from garden to garden',
        'Warm low-level lighting along the terrace edge'
      ],
      images: [
        { file: 'grove-exterior', alt: 'Single-storey residence with a wide timber screen door, white render and a stepping-stone path through ferns.', label: 'Architectural reference' },
        { file: 'forest-pavilion', alt: 'Dark timber-and-glass living pavilion glowing with warm light beside a timber deck in a forest clearing.', label: 'Architectural reference' },
        { file: 'grove-interior', alt: 'Bright living room with a timber ceiling, pale sofas, rattan chairs and sliding doors to a tropical garden.', label: 'Illustrative interior' },
        { file: 'grove-kitchen', alt: 'Kitchen with warm timber cabinetry, a pale counter and two bar stools beneath a concrete ceiling.', label: 'Illustrative interior' }
      ],
      plan: {
        file: 'grove',
        label: 'Ground floor',
        note: 'One level · 60 m² building area'
      }
    },
    {
      id: 'mist',
      slug: 'the-mist',
      name: 'The Mist',
      category: 'Medium',
      collectionIndex: '02',
      tagline: 'Room for the family',
      price: 1750000000,
      landArea: 120,
      buildingArea: 90,
      floors: 2,
      bedrooms: 3,
      bathrooms: 2,
      livingDining: '5.4 × 6.4 m',
      kitchen: '2.8 × 3.4 m',
      parking: '1 car, covered carport',
      ceiling: '3.4 m living, 2.9 m upper floor',
      summary:
        'Two storeys, one long view. The Mist lifts the shared rooms into the treetops and keeps the sleeping rooms grounded — a house that changes character between floors.',
      intro:
        'The Mist is the middle collection and the most sociable. The ground floor holds entry, kitchen and a guest room; the upper floor is given almost entirely to a single living and dining room with glazing on two sides. A deep balcony runs the length of the upper level.',
      approach:
        'The section drives the design. Raising the living room brings light deeper into the plan and puts the room level with the canopy. A stair of pale timber and steel connects the two floors without closing either of them off.',
      materials: [
        { name: 'Structure', detail: 'Concrete frame with steel stair and balcony edge' },
        { name: 'Walls', detail: 'Split-face stone, oiled timber slats, chalk plaster' },
        { name: 'Floors', detail: 'Honed stone below, oak above' },
        { name: 'Glazing', detail: 'Two-sided glazing to the upper living room' }
      ],
      features: [
        'Upper living room with glazing on two sides',
        'Full-length balcony beneath deep overhangs',
        'Ground-floor guest room or study',
        'Pale timber and steel stair',
        'Separate wet and dry kitchen zones'
      ],
      images: [
        { file: 'mist-exterior', alt: 'Two-storey residence in white stone and oiled timber, with full-height glazing and lush garden planting.', label: 'Architectural reference' },
        { file: 'mist-interior', alt: 'Double-height timber-framed windows framing tropical planting, with a long sofa and sculptural timber tables.', label: 'Illustrative interior' },
        { file: 'living-warm-view', alt: 'Warmly lit sitting room with a low timber table and an open door framing a misty highland hillside.', label: 'Illustrative interior' },
        { file: 'material-stone-timber', alt: 'Rough stone pier meeting oiled timber slat cladding beneath a timber ceiling.', label: 'Material reference' }
      ],
      plan: {
        file: 'mist',
        label: 'Ground & upper floor',
        note: 'Two levels · 90 m² building area'
      }
    },
    {
      id: 'summit',
      slug: 'the-summit',
      name: 'The Summit',
      category: 'Luxury',
      collectionIndex: '03',
      tagline: 'The long view',
      price: 2450000000,
      landArea: 180,
      buildingArea: 140,
      floors: 2,
      bedrooms: 4,
      bathrooms: 3,
      livingDining: '6.8 × 7.6 m',
      kitchen: '3.2 × 4.0 m, plus pantry',
      parking: '2 cars, covered carport',
      ceiling: '3.8 m living, 3.0 m upper floor',
      summary:
        'The largest collection: a broad, low-slung house with rooms that open in several directions and a material palette kept deliberately narrow.',
      intro:
        'The Summit is arranged as two offset volumes. The lower volume is public — living, dining, kitchen and a covered terrace that runs the full width of the house. The upper volume holds four bedrooms and a family room, set back to create shelter and shade.',
      approach:
        'Restraint carries the luxury here. One stone, one timber, one glass detail, repeated carefully. The house is oriented so that its shared rooms face the garden and the changing weather, while the sleeping rooms stay quiet and enclosed.',
      materials: [
        { name: 'Structure', detail: 'Concrete frame with long-span timber roof' },
        { name: 'Walls', detail: 'Hand-laid stone, oiled hardwood, chalk plaster' },
        { name: 'Floors', detail: 'Large-format honed stone, oak in bedrooms' },
        { name: 'Glazing', detail: 'Full-height sliding walls to terrace and garden' }
      ],
      features: [
        'Two offset volumes with a sheltered courtyard between',
        'Full-width covered terrace',
        'Living room with 3.8 m ceiling',
        'Pantry and service yard behind the kitchen',
        'Family room on the upper floor',
        'Two covered parking bays'
      ],
      images: [
        { file: 'summit-exterior', alt: 'Two-storey residence with tall stone-clad columns, deep timber eaves and full-height glazing above a lawn.', label: 'Architectural reference' },
        { file: 'summit-detail', alt: 'Low-angle detail of a deep timber eave, fine timber screens and rough stone wall against a tree canopy.', label: 'Architectural reference' },
        { file: 'summit-interior', alt: 'Double-height living room with a glass mezzanine, grey sofas and sliding glass doors opening onto a terrace.', label: 'Illustrative interior' },
        { file: 'interior-detail', alt: 'Warm plaster niche with backlit shelves beside a rough stone wall and linen seating.', label: 'Illustrative interior' }
      ],
      plan: {
        file: 'summit',
        label: 'Ground & upper floor',
        note: 'Two levels · 140 m² building area'
      }
    }
  ];

  root.RR = root.RR || {};
  root.RR.houses = houses;
})(window);
