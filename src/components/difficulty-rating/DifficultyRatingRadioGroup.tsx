import { ChangeEvent } from "react";
import Label from "../label/Label";
import RadioInput from "../input/Input";

interface DifficultyRatingRadioGroupProps {
  selectedOption: string | undefined;
  handleOptionChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

const difficultyOptions = [
  { id: "level-1", value: "easy", label: "Easy" },
  { id: "level-2", value: "moderate", label: "Moderate" },
  { id: "level-3", value: "difficult", label: "Difficult" },
  { id: "level-4", value: "master-chef", label: "Master Chef" },
];

const DifficultyRatingRadioGroup = ({
  selectedOption,
  handleOptionChange,
}: DifficultyRatingRadioGroupProps) => {
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-2">
      {difficultyOptions.map(({ id, value, label }) => (
        <span key={id} className="flex items-center gap-1.5">
          <RadioInput
            selectedOption={selectedOption}
            handleOptionChange={handleOptionChange}
            name="ratings"
            id={id}
            value={value}
          />
          <Label htmlFor={id} name={label} />
        </span>
      ))}
    </div>
  );
};

export default DifficultyRatingRadioGroup;
