import { useOutletContext, useParams, useNavigate } from "react-router-dom";
import { RecipesContext } from "../Layouts/RecipeLayout";
import { doc, DocumentData, updateDoc } from "firebase/firestore";
import { db } from "../../config/firebase";
import Loader from "../loader/Loader";
import { FormEvent, useRef, useState } from "react";

const Edit = () => {
  const { id } = useParams();
  const { recipes, isLoading, currentUser, setRecipes } =
    useOutletContext<RecipesContext>();

  // Derive the recipe on every render so it is found once recipes finish loading
  // (e.g. after a page refresh directly on /recipes/:id/edit).
  const recipe = recipes.find((r: DocumentData) => r.id === id);

  if (isLoading || (!recipe && recipes.length === 0)) {
    return <Loader />;
  }

  if (!recipe) {
    return <h1>Recipe not found</h1>;
  }

  if (recipe.uid !== currentUser) {
    return <h1>You are not allowed to edit this recipe</h1>;
  }

  // key resets the form's draft state if the user navigates to a different recipe
  return <EditForm key={recipe.id} recipe={recipe} setRecipes={setRecipes} />;
};

interface EditFormProps {
  recipe: DocumentData;
  setRecipes: RecipesContext["setRecipes"];
}

const EditForm = ({ recipe, setRecipes }: EditFormProps) => {
  const navigate = useNavigate();

  const [title, setTitle] = useState<string>(recipe.title ?? "");
  const [ingredients, setIngredients] = useState<string[]>(
    recipe.ingredients ?? [],
  );
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ingredientRef = useRef<HTMLInputElement>(null);

  const handleAddIngredient = () => {
    const input = ingredientRef.current;
    const newIngredient = input?.value.trim();
    if (!input || !newIngredient) return;

    setIngredients((prev) => [...prev, newIngredient]);
    input.value = "";
    input.focus();
  };

  const handleDeleteIngredient = (index: number) => {
    setIngredients((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Title is required.");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const updates = { title: trimmedTitle, ingredients };
      await updateDoc(doc(db, "recipes", recipe.id), updates);

      // Keep the layout's copy in sync so Single/Personal/Public show the edit.
      setRecipes((prev: DocumentData[]) =>
        prev.map((r) => (r.id === recipe.id ? { ...r, ...updates } : r)),
      );

      navigate(`/recipes/${recipe.id}`);
    } catch (err) {
      console.error(err);
      setError("Could not save the recipe. Please try again.");
      setIsSaving(false);
    }
  };

  const cancelUpdate = () => {
    navigate(`/recipes/${recipe.id}`);
  };

  return (
    <main className="h-dvh p-4">
      <form onSubmit={handleSubmit}>
        <label htmlFor="title">title:</label>
        <input
          className="ml-4"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <fieldset>
          <legend>ingredients:</legend>
          <div className="flex flex-col">
            <div>
              <input
                type="text"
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
              <button type="button" onClick={handleAddIngredient}>
                Add Ingredient
              </button>
            </div>
            <ul>
              {ingredients.map((ingredient, index) => (
                <li key={`${index}-${ingredient}`}>
                  {ingredient}
                  <button
                    type="button"
                    className="ml-3"
                    onClick={() => handleDeleteIngredient(index)}
                  >
                    delete
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </fieldset>
        {error && <p className="text-red-700">{error}</p>}
        <button type="submit" disabled={isSaving}>
          {isSaving ? "Saving..." : "Update Recipe"}
        </button>
        <button type="button" onClick={cancelUpdate} disabled={isSaving}>
          Cancel Update
        </button>
      </form>
    </main>
  );
};

export default Edit;
