// Simple className combiner
function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

// Button variants 
const buttonVariants = {
  default: "bg-primary text-primary-foreground hover:bg-primary/90",
  destructive: "bg-destructive text-white hover:bg-destructive/90",
  outline: "border bg-background text-foreground hover:bg-accent hover:text-accent-foreground",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  ghost: "hover:bg-accent hover:text-accent-foreground",
  link: "text-primary underline-offset-4 hover:underline",
};

const buttonSizes = {
  default: "h-9 px-4 py-2 gap-2",
  sm: "h-8 px-3 py-1.5 gap-1.5",
  lg: "h-10 px-6 py-2 gap-2",
  icon: "w-9 h-9 p-2",
};

function Button({ className = "", variant = "default", size = "default", ...props }) {
  return (
    <button
      className={cn(buttonVariants[variant], buttonSizes[size], className)}
      {...props}
    />
  );
}

// Export
export { Button };
