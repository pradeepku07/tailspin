import type { Game } from '../types/game';

export interface RankedGame {
    game: Game;
    rank: number | null;
}

function compareTitles(left: string, right: string): number {
    if (left < right) return -1;
    if (left > right) return 1;
    return 0;
}

/** Sorts games by rating, shares ranks for ties, and leaves unrated games unranked at the end. */
export function rankGames(games: Game[]): RankedGame[] {
    const sortedGames = [...games].sort((left, right) => {
        if (left.starRating === null) {
            return right.starRating === null ? compareTitles(left.title, right.title) : 1;
        }
        if (right.starRating === null) return -1;
        return right.starRating - left.starRating || compareTitles(left.title, right.title);
    });

    let previousRating: number | null = null;
    let previousRank = 0;
    let ratedIndex = 0;

    return sortedGames.map((game) => {
        if (game.starRating === null) {
            return { game, rank: null };
        }

        ratedIndex += 1;
        const rank = game.starRating === previousRating ? previousRank : ratedIndex;
        previousRating = game.starRating;
        previousRank = rank;
        return { game, rank };
    });
}
