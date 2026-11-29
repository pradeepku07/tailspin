import { describe, expect, it } from 'vitest';
import type { Game } from '../types/game';
import { rankGames } from './leaderboard';

function createGame(title: string, starRating: number | null): Game {
    return {
        id: title.length,
        title,
        description: '',
        publisher: null,
        category: null,
        starRating,
    };
}

describe('rankGames', () => {
    it('sorts by rating, shares tied ranks, and skips the next rank', () => {
        const games = [
            createGame('Lower rated', 3.5),
            createGame('Tie B', 4.5),
            createGame('Tie A', 4.5),
        ];

        expect(rankGames(games).map(({ game, rank }) => [game.title, rank])).toEqual([
            ['Tie A', 1],
            ['Tie B', 1],
            ['Lower rated', 3],
        ]);
    });

    it('places unrated games last without assigning them a rank', () => {
        const games = [
            createGame('Unrated B', null),
            createGame('Rated', 0),
            createGame('Unrated A', null),
        ];

        expect(rankGames(games).map(({ game, rank }) => [game.title, rank])).toEqual([
            ['Rated', 1],
            ['Unrated A', null],
            ['Unrated B', null],
        ]);
    });
});
