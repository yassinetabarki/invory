import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';
import { PageHeader } from '@/components/shared/page-header';

describe('<PageHeader>', () => {
    it('renders the title as the page heading', () => {
        render(<PageHeader title="Materials" />);

        expect(
            screen.getByRole('heading', { level: 1, name: 'Materials' }),
        ).toBeInTheDocument();
    });

    it('renders the description and actions when given', () => {
        render(
            <PageHeader
                title="Materials"
                description="Everything in stock"
                actions={<button type="button">Add material</button>}
            />,
        );

        expect(screen.getByText('Everything in stock')).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Add material' }),
        ).toBeInTheDocument();
    });

    it('omits the description and actions when not given', () => {
        render(<PageHeader title="Materials" />);

        expect(screen.queryByRole('button')).not.toBeInTheDocument();
        expect(screen.getAllByText(/./)).toHaveLength(1);
    });

    it('renders the note as a muted line under the description (INV-39)', () => {
        render(
            <PageHeader
                title="Orders"
                description="Every order your clients place with you."
                descriptionNote="1 product has no price."
            />,
        );

        const description = screen.getByText(
            'Every order your clients place with you.',
        );
        const note = screen.getByText('1 product has no price.');

        expect(note).toHaveClass('text-muted-foreground');
        expect(
            description.compareDocumentPosition(note) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
    });

    it('omits the note when not given', () => {
        render(
            <PageHeader
                title="Orders"
                description="Every order your clients place with you."
            />,
        );

        expect(
            screen.queryByText('1 product has no price.'),
        ).not.toBeInTheDocument();
    });
});
