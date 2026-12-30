import { and, eq, ne, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { matches, predictionOutcomes, users, votes } from "@/lib/db/schema";

/**
 * Saves the final score, closes voting and counts every fan's vote.
 * Votes are counted only the first time a match is finished; later calls just
 * correct the score. Returns false if the match was already finished.
 */
export async function finishMatch(id: string, homeScore: number, awayScore: number) {
  const outcome = homeScore > awayScore ? "HOME" : homeScore < awayScore ? "AWAY" : "DRAW";

  return db.transaction(async (tx) => {
    const values = {
      homeScore,
      awayScore,
      status: "FINISHED" as const,
      votingLocked: true,
      predictionCorrect: sql<boolean | null>`case when ${matches.predictionWinner} is null then null else ${matches.predictionWinner} = ${outcome} end`,
      updatedAt: new Date(),
    };
    const [first] = await tx
      .update(matches)
      .set(values)
      .where(and(eq(matches.id, id), ne(matches.status, "FINISHED")))
      .returning({ id: matches.id });

    if (!first) {
      await tx.update(matches).set(values).where(eq(matches.id, id));
      return false;
    }

    for (const vote of await tx.select().from(votes).where(eq(votes.matchId, id))) {
      const correct = vote.choice === outcome;
      const [added] = await tx
        .insert(predictionOutcomes)
        .values({ matchId: id, userId: vote.userId, choice: vote.choice, correct })
        .onConflictDoNothing({ target: [predictionOutcomes.matchId, predictionOutcomes.userId] })
        .returning({ id: predictionOutcomes.id });
      if (!added) continue;
      await tx
        .update(users)
        .set({
          totalPredictions: sql`${users.totalPredictions} + 1`,
          correctPredictions: sql`${users.correctPredictions} + ${correct ? 1 : 0}`,
          incorrectPredictions: sql`${users.incorrectPredictions} + ${correct ? 0 : 1}`,
          currentStreak: correct ? sql`${users.currentStreak} + 1` : 0,
          bestStreak: correct ? sql`greatest(${users.bestStreak}, ${users.currentStreak} + 1)` : users.bestStreak,
          updatedAt: new Date(),
        })
        .where(eq(users.id, vote.userId));
    }
    return true;
  });
}
