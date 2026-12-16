import { ChangeEvent } from "react";

interface RadioInputProps {
  selectedOption: string | undefined;
  handleOptionChange: (e: ChangeEvent<HTMLInputElement>) => void;
  name: string;
  id: string;
  value: string;
}

const RadioInput = ({
  selectedOption,
  handleOptionChange,
  name,
  id,
  value,
}: RadioInputProps) => {
  return (
    <input
      type="radio"
      checked={selectedOption === value}
      onChange={handleOptionChange}
      name={name}
      id={id}
      value={value}
    />
  );
};

export default RadioInput;
