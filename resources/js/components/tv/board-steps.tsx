import { Factory } from 'lucide-react';
import type { CSSProperties } from 'react';
import { BoardBatchCard } from '@/components/tv/board-batch-card';
import {
    BOARD_TYPE,
    NOTHING_IN_PRODUCTION,
    NOTHING_IN_PRODUCTION_SENTENCE,
    formatMore,
    formatNothingIn,
} from '@/components/tv/board-format';
import { formatCount } from '@/lib/format';
import type { TvBoardData } from '@/types/domain';

type BoardStepsProps = {
    production: TvBoardData['production'];
    steps: TvBoardData['steps'];
    /** Any step holds more than 5 batches: compact cards everywhere. */
    compact: boolean;
    /** 5 to 7 steps: narrower columns, the dedicated narrow card, the step name wraps. */
    narrow: boolean;
    locale: string;
};

/**
 * The board's production zone (INV-40-e, INV-42-m): one column per step in path
 * order, In cutting first and Put in stock never a column, each with its name,
 * the server's units, batches and pieces, and a list of its records oldest
 * first. Batches and pieces are named only when above 0. With neither at all
 * the zone says so instead. Nothing here is focusable and nothing is added up:
 * every figure and cap is the server's.
 */
export function BoardSteps({
    production,
    steps,
    compact,
    narrow,
    locale,
}: BoardStepsProps) {
    if (production.batches === 0 && production.pieces === 0) {
        return (
            <div
                data-slot="production-empty"
                className="flex h-full min-h-72 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border px-6 py-12 text-center"
            >
                <Factory
                    aria-hidden="true"
                    className="size-12 text-muted-foreground"
                />
                <p
                    className="font-semibold"
                    style={{ fontSize: BOARD_TYPE.name }}
                >
                    {NOTHING_IN_PRODUCTION}
                </p>
                <p
                    className="max-w-2xl text-muted-foreground"
                    style={{ fontSize: BOARD_TYPE.body }}
                >
                    {NOTHING_IN_PRODUCTION_SENTENCE}
                </p>
            </div>
        );
    }

    return (
        <div
            className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[repeat(var(--board-steps),minmax(0,1fr))] lg:gap-6"
            style={{ '--board-steps': steps.length } as CSSProperties}
        >
            {steps.map((step) => (
                <section
                    key={step.ref}
                    data-slot="step"
                    aria-labelledby={`step-${step.ref}`}
                    className="flex min-w-0 flex-col"
                >
                    <h2
                        id={`step-${step.ref}`}
                        className="font-semibold [overflow-wrap:anywhere]"
                        style={{ fontSize: BOARD_TYPE.step }}
                    >
                        {step.name}
                    </h2>

                    <p
                        data-slot="step-figures"
                        className="mt-1 text-muted-foreground"
                        style={{ fontSize: BOARD_TYPE.body }}
                    >
                        <StepFigure
                            value={step.units}
                            singular="unit"
                            plural="units"
                            locale={locale}
                        />
                        {step.batches > 0 && (
                            <>
                                {' · '}
                                <StepFigure
                                    value={step.batches}
                                    singular="batch"
                                    plural="batches"
                                    locale={locale}
                                />
                            </>
                        )}
                        {step.pieces > 0 && (
                            <>
                                {' · '}
                                <StepFigure
                                    value={step.pieces}
                                    singular="piece"
                                    plural="pieces"
                                    locale={locale}
                                />
                            </>
                        )}
                    </p>

                    <div
                        aria-hidden="true"
                        className="mt-2 h-[3px] bg-border"
                    />

                    <ul className="mt-3 flex min-w-0 flex-col gap-2">
                        {step.cards.map((card) => (
                            <BoardBatchCard
                                key={card.number}
                                card={card}
                                stepName={step.name}
                                locale={locale}
                                compact={compact && !narrow}
                                narrow={narrow}
                            />
                        ))}
                    </ul>

                    {step.cards.length === 0 && (
                        <p
                            className="mt-3 text-muted-foreground"
                            style={{ fontSize: BOARD_TYPE.body }}
                        >
                            {formatNothingIn(step.name)}
                        </p>
                    )}

                    {step.more > 0 && (
                        <p
                            data-slot="more-batches"
                            className="mt-2 text-muted-foreground"
                            style={{ fontSize: BOARD_TYPE.body }}
                        >
                            {formatMore(step.more, step.pieces, locale)}
                        </p>
                    )}
                </section>
            ))}
        </div>
    );
}

/** One figure of a column's counts (INV-42-m): the number in mono digits and its noun. */
function StepFigure({
    value,
    singular,
    plural,
    locale,
}: {
    value: number;
    singular: string;
    plural: string;
    locale: string;
}) {
    return (
        <>
            <span className="font-mono tabular-nums">
                {formatCount(value, locale)}
            </span>{' '}
            {value === 1 ? singular : plural}
        </>
    );
}
