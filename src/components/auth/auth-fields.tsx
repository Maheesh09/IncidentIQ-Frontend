import { useState } from "react";
import type { Control, FieldPath, FieldValues } from "react-hook-form";

import { Icon } from "@/components/icon";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

const INPUT_CLASS = "h-11 rounded-xl bg-surface-container-lowest px-space-md";

type FieldProps<TValues extends FieldValues> = Readonly<{
  control: Control<TValues>;
  name: FieldPath<TValues>;
}>;

export function EmailField<TValues extends FieldValues>({ control, name }: FieldProps<TValues>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>Work email</FormLabel>
          <FormControl>
            <Input
              {...field}
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              className={INPUT_CLASS}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

type PasswordFieldProps<TValues extends FieldValues> = FieldProps<TValues> &
  Readonly<{ autoComplete: "current-password" | "new-password"; hint?: string }>;

export function PasswordField<TValues extends FieldValues>({
  control,
  name,
  autoComplete,
  hint,
}: PasswordFieldProps<TValues>) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>Password</FormLabel>
          <div className="relative">
            <FormControl>
              <Input
                {...field}
                type={isVisible ? "text" : "password"}
                autoComplete={autoComplete}
                className={`${INPUT_CLASS} pr-11`}
              />
            </FormControl>
            <button
              type="button"
              aria-label="Show password"
              aria-pressed={isVisible}
              onClick={() => setIsVisible((visible) => !visible)}
              className="absolute inset-y-0 right-3 flex items-center rounded text-outline transition-colors hover:text-on-surface focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <Icon name={isVisible ? "visibility_off" : "visibility"} />
            </button>
          </div>
          {hint && <FormDescription>{hint}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
