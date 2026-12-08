import { BOARD_TYPE } from '@/components/tv/board-format';
import { useInitials } from '@/hooks/use-initials';

type BoardProductPhotoProps = {
    /** The batch card's product; the name is printed beside the photo. */
    product: { name: string; photo_url: string | null };
};

/**
 * The batch card's 48 px tile (INV-40-e): the product's photo, or its initials
 * on grey when it has none. Decorative: the product's name is beside it, and
 * the photo's empty alt keeps screen readers from saying it twice.
 */
export function BoardProductPhoto({ product }: BoardProductPhotoProps) {
    const getInitials = useInitials();

    if (product.photo_url !== null) {
        return (
            <img
                data-slot="photo"
                src={product.photo_url}
                alt=""
                loading="lazy"
                decoding="async"
                className="size-12 shrink-0 rounded-md border border-border bg-muted object-cover"
            />
        );
    }

    return (
        <span
            data-slot="photo"
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-md border border-border bg-muted font-semibold text-muted-foreground"
            style={{ fontSize: BOARD_TYPE.body }}
        >
            {getInitials(product.name)}
        </span>
    );
}
