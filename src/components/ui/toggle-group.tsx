import * as React from "react";
import { type VariantProps } from "class-variance-authority";

import {
  ToggleGroup as AnimateToggleGroup,
  ToggleGroupItem as AnimateToggleGroupItem,
  type ToggleGroupProps as AnimateToggleGroupProps,
  type ToggleGroupItemProps as AnimateToggleGroupItemProps,
} from "@/components/animate-ui/components/radix/toggle-group";
import { toggleVariants } from "@/components/animate-ui/components/radix/toggle";
import { cn } from "@/lib/utils";

type ToggleGroupProps = AnimateToggleGroupProps;

function ToggleGroup({ className, ...props }: ToggleGroupProps) {
  return (
    <AnimateToggleGroup
      className={cn("bg-muted flex items-center gap-1 rounded-lg p-1", className)}
      {...props}
    />
  );
}

type ToggleGroupItemProps = AnimateToggleGroupItemProps;

function ToggleGroupItem({ className, ...props }: ToggleGroupItemProps) {
  return (
    <AnimateToggleGroupItem
      className={cn(
        "data-[state=on]:bg-primary data-[state=on]:text-primary-foreground cursor-pointer",
        className,
      )}
      {...props}
    />
  );
}

export {
  ToggleGroup,
  ToggleGroupItem,
  toggleVariants,
  type ToggleGroupProps,
  type ToggleGroupItemProps,
};
