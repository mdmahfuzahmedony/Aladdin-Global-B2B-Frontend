
import CategoryIcon from "@/components/category/CategoryIcon";

export default function CategoryVisual({
  name,
  image,
  icon,
  size = 25,
  className = "",
}: {
  name: string;
  image?: string | null;
  icon?: string | null;
  size?: number;
  className?: string;
}) {
  return (
    <CategoryIcon
      icon={icon}
      name={name}
      size={size}
      className={className}
    />
  );
}
