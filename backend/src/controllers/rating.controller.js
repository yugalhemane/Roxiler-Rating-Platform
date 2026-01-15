import prisma from "../utils/prisma.js";
import { ratingSchema } from "../utils/zod.schemas.js";

/* Submit or update rating */
export const rateStore = async (req, res) => {
  const userId = req.user.id;
  try {
    const { storeId, rating } = ratingSchema.parse(req.body);


  const existing = await prisma.rating.findUnique({
    where: {
      userId_storeId: {
        userId,
        storeId,
      },
    },
  });

  if (existing) {
    const updated = await prisma.rating.update({
      where: { id: existing.id },
      data: { rating },
    });
    return res.json(updated);
  }

  const newRating = await prisma.rating.create({
    data: {
      rating,
      userId,
      storeId,
    },
  });

  res.json(newRating);
  } catch (error) {
    if (error.errors) return res.status(400).json(error.errors);
    res.status(500).json({ message: error.message });
  }
};
