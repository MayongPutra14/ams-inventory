import { cn } from "@/utils/cn";

/** Content wrapper using the 98%/95% page-container rule from index.css. */
export function PageContainer({ className, children, ...props }) {
  return (
    <div className={cn("page-container", className)} {...props}>
      {children}
    </div>
  );
}

export default PageContainer;
