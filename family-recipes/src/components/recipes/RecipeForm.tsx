import { FormEvent, useRef, useState } from "react";
import DifficultyRatingScore from "../difficulty-rating/DiffcultyRatingScore";
import { RecipeFields } from "./recipeFields";

interface RecipeFormProps {
  initialValues: RecipeFields;
  submitLabel: string;
  onSubmit: (values: RecipeFields) => Promise<void>;
  onCancel: () => void;
}

const inputClass =
  "w-full rounded-md border-1 border-amber-300 bg-white p-1 hover:bg-amber-100 focus-visible:bg-amber-100 focus-visible:outline-amber-500";
const buttonClass =
  "rounded-md border-1 border-amber-300 bg-amber-100 px-3 py-1 hover:bg-amber-300 focus-visible:outline-amber-500 disabled:opacity-50";
const labelClass = "font-semibold text-amber-950";

const RecipeForm = ({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
}: RecipeFormProps) => {
  const [values, setValues] = useState<RecipeFields>(initialValues);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ingredientRef = useRef<HTMLInputElement>(null);

  const setField = <K extends keyof RecipeFields>(
    key: K,
    value: RecipeFields[K],
  ) => setValues((prev) => ({ ...prev, [key]: value }));

  const handleAddIngredient = () => {
    const input = ingredientRef.current;
    const newIngredient = input?.value.trim();
    if (!input || !newIngredient) return;

    setValues((prev) => ({
      ...prev,
      ingredients: [...prev.ingredients, newIngredient],
    }));
    input.value = "";
    input.focus();
  };

  const handleDeleteIngredient = (index: number) => {
    setValues((prev) => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmed: RecipeFields = {
      ...values,
      title: values.title.trim(),
      directions: values.directions.trim(),
      foodCategory: values.foodCategory.trim(),
      prepTime: values.prepTime.trim(),
      cookTime: values.cookTime.trim(),
    };

    if (!trimmed.title) return setError("Title is required.");
    if (trimmed.ingredients.length === 0)
      return setError("Add at least one ingredient.");
    if (!trimmed.directions) return setError("Directions are required.");

    setIsSaving(true);
    setError(null);

    try {
      await onSubmit(trimmed);
      // On success the parent navigates away, so there is no state to reset.
    } catch (err) {
      console.error(err);
      setError("Could not save the recipe. Please try again.");
      setIsSaving(false);
    }
  };

  return (
    <main className="p-4">
      <form
        onSubmit={handleSubmit}
        className="mx-auto flex max-w-xl flex-col gap-4 rounded bg-[url(/paper.jpg)] px-6 py-4 shadow-lg shadow-gray-700"
      >
        <div>
          <label htmlFor="title" className={labelClass}>
            title:
          </label>
          <input
            id="title"
            className={inputClass}
            value={values.title}
            onChange={(e) => setField("title", e.target.value)}
            required
          />
        </div>

        <fieldset>
          <legend className={labelClass}>ingredients:</legend>
          <div className="flex gap-2">
            <input
              type="text"
              aria-label="new ingredient"
              className={inputClass}
              ref={ingredientRef}
              placeholder="Enter ingredient"
              onKeyDown={(e) => {
                // Enter adds an ingredient instead of submitting the form
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddIngredient();
                }
              }}
            />
            <button
              type="button"
              className={`${buttonClass} shrink-0`}
              onClick={handleAddIngredient}
            >
              add
            </button>
          </div>
          <ul className="mt-2 ml-2">
            {values.ingredients.map((ingredient, index) => (
              <li key={`${index}-${ingredient}`}>
                {ingredient}
                <button
                  type="button"
                  className="ml-3 text-sm text-red-700 hover:underline"
                  onClick={() => handleDeleteIngredient(index)}
                  aria-label={`remove ${ingredient}`}
                >
                  remove
                </button>
              </li>
            ))}
          </ul>
        </fieldset>

        <div>
          <label htmlFor="directions" className={labelClass}>
            directions:
          </label>
          <textarea
            id="directions"
            className={`${inputClass} min-h-32`}
            value={values.directions}
            onChange={(e) => setField("directions", e.target.value)}
            required
          />
        </div>

        <fieldset className="flex flex-wrap gap-x-4">
          <DifficultyRatingScore
            rating={values.difficultyRating}
            setRating={(rating) => setField("difficultyRating", rating)}
          />
        </fieldset>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="foodCategory" className={labelClass}>
              category:
            </label>
            <input
              id="foodCategory"
              className={inputClass}
              placeholder="e.g. dessert"
              value={values.foodCategory}
              onChange={(e) => setField("foodCategory", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="prepTime" className={labelClass}>
              prep time:
            </label>
            <input
              id="prepTime"
              className={inputClass}
              placeholder="e.g. 15 min"
              value={values.prepTime}
              onChange={(e) => setField("prepTime", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="cookTime" className={labelClass}>
              cook time:
            </label>
            <input
              id="cookTime"
              className={inputClass}
              placeholder="e.g. 1 hr"
              value={values.cookTime}
              onChange={(e) => setField("cookTime", e.target.value)}
            />
          </div>
        </div>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={values.makeRecipePublic}
            onChange={(e) => setField("makeRecipePublic", e.target.checked)}
          />
          share this recipe publicly
        </label>

        {error && (
          <p role="alert" className="text-red-700">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <button type="submit" className={buttonClass} disabled={isSaving}>
            {isSaving ? "saving..." : submitLabel}
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={onCancel}
            disabled={isSaving}
          >
            cancel
          </button>
        </div>
      </form>
    </main>
  );
};

export default RecipeForm;
