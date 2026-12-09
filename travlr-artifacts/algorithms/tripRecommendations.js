
const millisecondsPerDay = 1000 * 60 * 60 * 24;

// Convert a date into a whole number representing its day.
const getDayNumber = (value) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return Math.floor(
        Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
        / millisecondsPerDay
    );
};

// Convert the trip's price into a number.
const getPrice = (value) => {
    return Number(String(value || '').replace(/[$,]/g, ''));
};

// Recommend trips using the customer's preferences.
const recommendTrips = (trips, preferences) => {
    const maxBudget = Number(preferences.maxBudget);
    const preferredCategory = String(preferences.preferredCategory || '')
        .trim()
        .toLowerCase();

    const preferredDay = getDayNumber(preferences.preferredDate);

    if (!Number.isFinite(maxBudget) || maxBudget <= 0) {
        throw new Error('A valid maximum budget is required.');
    }

    if (!preferredCategory || preferredDay === null) {
        throw new Error('A category and preferred date are required.');
    }

    // Step 1: Remove trips that exceed the budget or don't match the category.
    const affordableTrips = trips.map((trip) => ({
        trip,
        price: getPrice(trip.perPerson),
        tripDay: getDayNumber(trip.start),
    }))
        .filter((item) =>
            Number.isFinite(item.price) &&
            item.price >= 0 &&
            item.price <= maxBudget &&
            item.tripDay !== null &&
            String(item.trip.category || '').trim().toLowerCase() === preferredCategory
        );

    // Find the largest date difference among affordable trips.
    const largestDateGap = affordableTrips.reduce((largest, item) => {
        const gap = Math.abs(item.tripDay - preferredDay);
        return Math.max(largest, gap);
    }, 0);

    // Step 2: Give each affordable trip a recommendation score.
    const rankedTrips = affordableTrips.map((item) => {
        const categoryMatches =
            String(item.trip.category || '').trim().toLowerCase() === preferredCategory;

        const categoryPoints = categoryMatches ? 50 : 0;

        const budgetPoints = Math.round(
            ((maxBudget - item.price) / maxBudget) * 30
        );

        const dateGap = Math.abs(item.tripDay - preferredDay);

        const datePoints = largestDateGap === 0
            ? 20
            : Math.round((1 - dateGap / largestDateGap) * 20);

        const recommendationScore =
            categoryPoints + budgetPoints + datePoints;

        return {
            ...item.trip,
            recommendationScore,
            dateGap,
        };
    });

    // Step 3: Put the highest-scoring trips first.
    rankedTrips.sort((a, b) =>
        b.recommendationScore - a.recommendationScore ||
        a.dateGap - b.dateGap ||
        getPrice(a.perPerson) - getPrice(b.perPerson)
    );

    return rankedTrips;
};

module.exports = { recommendTrips };
