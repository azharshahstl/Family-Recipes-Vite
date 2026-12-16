import { ChangeEvent } from "react";
import Label from "../label/Label";

interface DifficultyRatingRadioGroupProps {
  selectedOption: string | undefined;
  handleOptionChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

const DifficultyRatingRadioGroup = ({
  selectedOption,
  handleOptionChange,
}: DifficultyRatingRadioGroupProps) => {
  return (
    <div>
      <input
        type="radio"
        checked={selectedOption === "easy"}
        onChange={handleOptionChange}
        name="ratings"
        id="level-1"
        value="easy"
      />
      <Label htmlFor="level-1" name="Easy" />
      <input
        type="radio"
        checked={selectedOption === "moderate"}
        onChange={handleOptionChange}
        name="ratings"
        id="level-2"
        value="moderate"
      />
      <Label htmlFor="level-2" name="Moderate" />
      <input
        type="radio"
        checked={selectedOption === "difficult"}
        onChange={handleOptionChange}
        name="ratings"
        id="level-3"
        value="difficult"
      />
      <Label htmlFor="level-3" name="Difficult" />
      <input
        type="radio"
        checked={selectedOption === "master-chef"}
        onChange={handleOptionChange}
        name="ratings"
        id="level-4"
        value="master-chef"
      />
      <Label htmlFor="level-4" name="Master Chef" />
    </div>
  );
};

export default DifficultyRatingRadioGroup;
