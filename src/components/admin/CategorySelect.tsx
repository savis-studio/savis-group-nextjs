"use client";

import { FieldError, SelectInput, useField, useFormFields } from "@payloadcms/ui";
import type { TextFieldClientComponent } from "payload";
import { topicsOf } from "@/lib/insight-categories";

/** The article's topic as a list to pick from; what it offers follows the chosen category. Stored as plain text. */
export const CategorySelect: TextFieldClientComponent = ({ field, path, readOnly }) => {
  const { value, setValue, showError, errorMessage, disabled } = useField<string>({ path });
  const category = useFormFields(([fields]) => fields.type?.value);
  const topics = topicsOf(category);

  return (
    <SelectInput
      name={path}
      path={path}
      label={field.label}
      description={field.admin?.description}
      required
      readOnly={readOnly || disabled}
      placeholder={category ? "Select a topic" : "Choose a category first"}
      options={topics.map((c) => ({ label: c, value: c }))}
      value={value && topics.includes(value) ? value : ""}
      showError={showError}
      Error={<FieldError path={path} message={errorMessage} showError={showError} />}
      onChange={(option) => setValue(Array.isArray(option) ? "" : (option?.value ?? ""))}
    />
  );
};
