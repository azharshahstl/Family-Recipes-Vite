import { ChangeEvent } from "react";
import Legend from "../legend/Legend";
import DifficultyRatingRadioGroup from "./DifficultyRatingRadioGroup";

interface DifficultyRatingScoreProps {
  rating: string | undefined;
  setRating: (rating: string) => void;
}

const DifficultyRatingScore = ({
  rating,
  setRating,
}: DifficultyRatingScoreProps) => {
  const handleOptionChange = (e: ChangeEvent<HTMLInputElement>) => {
    setRating(e.target.value);
  };

  return (
    <>
      <Legend title="Choose the difficulty level" />
      <DifficultyRatingRadioGroup
        selectedOption={rating}
        handleOptionChange={handleOptionChange}
      />
    </>
  );
};

export default DifficultyRatingScore;
