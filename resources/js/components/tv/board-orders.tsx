import {
    BoardOrderCard,
    BoardWaitingLineRow,
} from '@/components/tv/board-order-card';
import {
    BOARD_TYPE,
    NO_NEW_ORDERS,
    NO_NEW_ORDERS_SENTENCE,
    NO_OLDER_ORDER_WAITING,
    formatMoreNewOrders,
    formatMoreWaiting,
    formatNewOrdersHead,
    formatWaitingHead,
} from '@/components/tv/board-format';
import type { TvBoardData } from '@/types/domain';

type BoardOrdersProps = {
    orders: TvBoardData['orders'];
    locale: string;
};

/**
 * The board's orders zone (INV-40-f): New orders on top with the cards the
 * server sends (newest first, at most 3) and Waiting below with its lines
 * (oldest first, at most 3). Every count, cap and "and N more" comes from the
 * server; the page only formats the words. Nothing here is focusable.
 */
export function BoardOrders({ orders, locale }: BoardOrdersProps) {
    const newOrders = orders.new;
    const waiting = orders.waiting;

    return (
        <div data-slot="orders-zone" className="flex flex-col gap-6 lg:gap-8">
            <section
                data-slot="new-orders"
                aria-labelledby="new-orders-title"
                className="flex min-w-0 flex-col"
            >
                <h2
                    id="new-orders-title"
                    className="font-semibold"
                    style={{ fontSize: BOARD_TYPE.step }}
                >
                    New orders
                </h2>

                <p
                    data-slot="new-head"
                    className="mt-1 text-muted-foreground"
                    style={{ fontSize: BOARD_TYPE.body }}
                >
                    {formatNewOrdersHead(newOrders, locale)}
                </p>

                {newOrders.count === 0 ? (
                    <div className="mt-3">
                        <p
                            className="font-semibold"
                            style={{ fontSize: BOARD_TYPE.body }}
                        >
                            {NO_NEW_ORDERS}
                        </p>
                        <p
                            className="text-muted-foreground"
                            style={{ fontSize: BOARD_TYPE.body }}
                        >
                            {NO_NEW_ORDERS_SENTENCE}
                        </p>
                    </div>
                ) : (
                    <>
                        <ul className="mt-3 flex min-w-0 flex-col gap-3">
                            {newOrders.cards.map((card, index) => (
                                <BoardOrderCard
                                    key={`${card.client}-${index}`}
                                    card={card}
                                    locale={locale}
                                />
                            ))}
                        </ul>

                        {newOrders.more > 0 && (
                            <p
                                data-slot="more-new-orders"
                                className="mt-2 text-muted-foreground"
                                style={{ fontSize: BOARD_TYPE.body }}
                            >
                                {formatMoreNewOrders(newOrders.more, locale)}
                            </p>
                        )}
                    </>
                )}
            </section>

            <section
                data-slot="waiting"
                aria-labelledby="waiting-title"
                className="flex min-w-0 flex-col"
            >
                <h2
                    id="waiting-title"
                    className="font-semibold"
                    style={{ fontSize: BOARD_TYPE.step }}
                >
                    Waiting
                </h2>

                <p
                    data-slot="waiting-head"
                    className="mt-1 text-muted-foreground"
                    style={{ fontSize: BOARD_TYPE.body }}
                >
                    {formatWaitingHead(waiting, locale)}
                </p>

                {waiting.count === 0 ? (
                    <p
                        data-slot="waiting-empty"
                        className="mt-3 text-muted-foreground"
                        style={{ fontSize: BOARD_TYPE.body }}
                    >
                        {NO_OLDER_ORDER_WAITING}
                    </p>
                ) : (
                    <>
                        <ul className="mt-3 flex min-w-0 flex-col gap-2">
                            {waiting.lines.map((line, index) => (
                                <BoardWaitingLineRow
                                    key={`${line.client}-${index}`}
                                    line={line}
                                    locale={locale}
                                />
                            ))}
                        </ul>

                        {waiting.more > 0 && (
                            <p
                                data-slot="more-waiting"
                                className="mt-2 text-muted-foreground"
                                style={{ fontSize: BOARD_TYPE.body }}
                            >
                                {formatMoreWaiting(waiting.more, locale)}
                            </p>
                        )}
                    </>
                )}
            </section>
        </div>
    );
}
