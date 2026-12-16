import type { InputHTMLAttributes } from "react";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";
import { cn } from "@/lib/utils";

type FormInputProps = {
    label: string;
    registration: UseFormRegisterReturn;
    error?: FieldError;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "name">;

const FormInput = ({ label, registration, error, id, className, ...inputProps }: FormInputProps) => {
    const inputId = id ?? registration.name;
    const errorId = `${inputId}-error`;

    return (
        <div className="form-item">
            <label htmlFor={inputId} className="form-label">
                {label}
            </label>
            <input
                id={inputId}
                className={cn("input-class w-full px-3.5 py-2.5", { "!border-red-500": error }, className)}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
                {...inputProps}
                {...registration}
            />
            {error?.message && (
                <p id={errorId} className="form-message">
                    {error.message}
                </p>
            )}
        </div>
    );
};

export default FormInput;
