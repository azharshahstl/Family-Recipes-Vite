import { ChangeEvent, FormEvent, useRef, useState } from "react";
import DifficultyRatingScore from "../difficulty-rating/DiffcultyRatingScore";
import { ImageChange, RecipeFields } from "./recipeFields";
import { processRecipeImage } from "../../utils/image";

interface RecipeFormProps {
  initialValues: RecipeFields;
  // The recipe's current small photo, if it has one (edit page only).
  initialThumbnail?: string;
  submitLabel: string;
  onSubmit: (values: RecipeFields, image: ImageChange) => Promise<void>;
  onCancel: () => void;
}

const inputClass =
  "w-full rounded-md border-1 border-amber-300 bg-white p-1 hover:bg-amber-100 focus-visible:bg-amber-100 focus-visible:outline-amber-500";
const buttonClass =
  "rounded-md border-1 border-amber-300 bg-amber-100 px-3 py-1 hover:bg-amber-300 focus-visible:outline-amber-500 disabled:opacity-50";
const labelClass = "font-semibold text-amber-950";

const RecipeForm = ({
  initialValues,
  initialThumbnail,
  submitLabel,
  onSubmit,
  onCancel,
}: RecipeFormProps) => {
  const [values, setValues] = useState<RecipeFields>(initialValues);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [imageChange, setImageChange] = useState<ImageChange>({
    type: "unchanged",
  });
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const ingredientRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const previewSrc =
    imageChange.type === "set"
      ? imageChange.thumbnail
      : imageChange.type === "remove"
        ? undefined
        : initialThumbnail;

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingImage(true);
    setImageError(null);
    try {
      const { thumbnail, full } = await processRecipeImage(file);
      setImageChange({ type: "set", thumbnail, full });
    } catch (err) {
      setImageError(
        err instanceof Error ? err.message : "Could not use that photo.",
      );
    } finally {
      setIsProcessingImage(false);
      // Allow choosing the same file again after removing it.
      e.target.value = "";
    }
  };

  const handleRemovePhoto = () => {
    setImageError(null);
    // Nothing stored yet means nothing to delete.
    setImageChange(
      initialThumbnail ? { type: "remove" } : { type: "unchanged" },
    );
  };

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
      await onSubmit(trimmed, imageChange);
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

        <div>
          <span className={labelClass}>photo:</span>
          {previewSrc && (
            <img
              src={previewSrc}
              alt="Recipe photo preview"
              className="mt-1 mb-2 max-h-56 w-full rounded object-cover"
            />
          )}
          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={photoInputRef}
              id="photo"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handlePhotoChange}
            />
            <button
              type="button"
              className={buttonClass}
              disabled={isProcessingImage}
              onClick={() => photoInputRef.current?.click()}
            >
              {isProcessingImage
                ? "preparing photo..."
                : previewSrc
                  ? "change photo"
                  : "add photo"}
            </button>
            {previewSrc && !isProcessingImage && (
              <button
                type="button"
                className="text-sm text-red-700 hover:underline"
                onClick={handleRemovePhoto}
              >
                remove photo
              </button>
            )}
          </div>
          {imageError && (
            <p role="alert" className="mt-1 text-sm text-red-700">
              {imageError}
            </p>
          )}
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
          <button
            type="submit"
            className={buttonClass}
            disabled={isSaving || isProcessingImage}
          >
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
