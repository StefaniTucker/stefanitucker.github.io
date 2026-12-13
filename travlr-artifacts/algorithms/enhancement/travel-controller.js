const Trip = require('../../app_api/models/travlr');
const { recommendTrips } = require('../utils/tripRecommendations');

const travel = async (req, res, next) => {
  try {
    const search = String(req.query.q || req.query.location || '').trim().toLowerCase();
    const maxPriceText = String(req.query.maxPrice || '').trim();
    const maxPrice = maxPriceText ? Number(maxPriceText.replace(/[$,]/g, '')) : null;
    const category = String(req.query.category || '').trim();
    let trips = await Trip.find({}).sort({ start: 1 }).lean().exec();
    const counts = { Beaches: 0, Cruises: 0, Mountains: 0 };
    for (const trip of trips) {
      const name = counts[String(trip.category || 'Beaches')] === undefined ? null : String(trip.category || 'Beaches');
      if (name) counts[name] += 1;
    }
    const categories = Object.entries(counts).map(([name, count]) => ({ name, count }));
    trips = trips.map((trip) => ({ ...trip, description: String(trip.description || '').replace(/<\/?p\s*>/gi, ' ').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim() }));

    const recommendationMode = req.query.recommend === '1';

    if (recommendationMode) {
      trips = recommendTrips(trips, {
        preferredCategory: req.query.preferredCategory,
        maxBudget: req.query.maxBudget,
        preferredDate: req.query.preferredDate,
      });
    } else {
      trips = trips.filter((trip) => {
        const matchesCategory = !category || String(trip.category || 'Beaches').toLowerCase() === category.toLowerCase();
        const matchesSearch = !search || [trip.code, trip.name, trip.resort, trip.category]
          .some((value) => String(value || '').toLowerCase().includes(search));
        const price = Number(String(trip.perPerson || '').replace(/[$,]/g, ''));
        const matchesPrice = maxPrice === null || !Number.isFinite(maxPrice) || price <= maxPrice;
        return matchesCategory && matchesSearch && matchesPrice;
      });
    }

    // Render the travel page with the trip results and customer preferences.
    return res.render('travel', {
      title: 'Travlr Getaways | Travel',
      activePage: 'travel',
      trips,
      categories,

      // Existing search values.
      query: String(req.query.q || req.query.location || ''),
      maxPrice: maxPriceText,
      category,

      // Recommendation form values.
      recommendationMode,
      preferredCategory: req.query.preferredCategory || '',
      maxBudget: req.query.maxBudget || '',
      preferredDate: req.query.preferredDate || '',

      // Page message.
      message: req.query.message || (trips.length ? '' : 'No trips match your search. Try another destination or price point.'),

      layout: false,
    });

  } catch (error) {
    console.error('Travel page could not retrieve trip data:', error.message);
    return res.status(200).render('travel', {
      title: 'Travlr Getaways | Travel', activePage: 'travel', trips: [], categories: [{ name: 'Beaches', count: 0 }, { name: 'Cruises', count: 0 }, { name: 'Mountains', count: 0 }],
      query: String(req.query.q || req.query.location || ''), maxPrice: String(req.query.maxPrice || ''), category: String(req.query.category || ''),
      message: 'Travel packages are temporarily unavailable. Confirm that MongoDB is running and try again.',
      layout: false,
    });
  }
};

module.exports = { travel };
