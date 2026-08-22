import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

describe("Field", () => {
  it("Labelとchild inputがhtmlFor/idで関連付けられる", () => {
    render(
      <Field label="氏名">
        <Input value="山田太郎" onChange={() => {}} />
      </Field>
    );
    const input = screen.getByLabelText("氏名");
    expect(input).toBeInTheDocument();
    expect(input).toHaveValue("山田太郎");
  });
});
