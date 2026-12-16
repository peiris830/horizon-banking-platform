import { transactionCategoryStyles } from "@/constants";
import { cn } from "@/lib/utils";

// `category` picks the colours; `label` overrides the text (e.g. style "Success", text "Completed").
const CategoryBadge = ({ category, label }: { category: string; label?: string }) => {
    const styles =
        transactionCategoryStyles[category as keyof typeof transactionCategoryStyles] ??
        transactionCategoryStyles.default;

    return (
        <span className={cn("category-badge", styles.borderColor, styles.chipBackgroundColor)}>
            <span aria-hidden="true" className={cn("size-2 rounded-full", styles.backgroundColor)} />
            <span className={cn("text-12 font-medium", styles.textColor)}>{label ?? category}</span>
        </span>
    );
};

export default CategoryBadge;
