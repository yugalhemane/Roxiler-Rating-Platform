import prisma from "../utils/prisma.js";

/* Get all stores with avg rating + user rating */
export const getStores = async (req, res) => {
  const userId = req.user.id;

  const stores = await prisma.store.findMany({
    include: {
      ratings: true,
    },
  });

  const response = stores.map((store) => {
    const avgRating =
      store.ratings.length === 0
        ? 0
        : (
            store.ratings.reduce((sum, r) => sum + r.rating, 0) /
            store.ratings.length
          ).toFixed(1);

    const userRating =
      store.ratings.find((r) => r.userId === userId)?.rating || null;

    return {
      id: store.id,
      name: store.name,
      address: store.address,
      averageRating: avgRating,
      userRating,
    };
  });

  res.json(response);
};
