import prisma from "../utils/prisma.js";

/* Users who rated owner’s store */
export const storeRatings = async (req, res) => {
  const ownerId = req.user.id;

  const store = await prisma.store.findFirst({
    where: { ownerId },
    include: {
      ratings: {
        include: {
          user: {
            select: { name: true, email: true },
          },
        },
      },
    },
  });

  if (!store) {
    return res.status(404).json({ message: "Store not found" });
  }

  const avg =
    store.ratings.length === 0
      ? 0
      : (
          store.ratings.reduce((s, r) => s + r.rating, 0) /
          store.ratings.length
        ).toFixed(1);

  res.json({
    store: store.name,
    averageRating: avg,
    ratings: store.ratings.map((r) => ({
      user: r.user.name,
      email: r.user.email,
      rating: r.rating,
    })),
  });
};
