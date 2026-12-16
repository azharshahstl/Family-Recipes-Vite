import { useOutletContext, useParams, useNavigate } from "react-router-dom";
import { RecipesContext } from "../Layouts/RecipeLayout";
import { doc, DocumentData, updateDoc } from "firebase/firestore";
import { db } from "../../config/firebase";
import Loader from "../loader/Loader";
import RecipeForm from "./RecipeForm";
import { emptyRecipe, RecipeFields } from "./recipeFields";

const Edit = () => {
  const { id } = useParams();
  const { recipes, isLoading, currentUser, setRecipes } =
    useOutletContext<RecipesContext>();
  const navigate = useNavigate();

  // Derived on every render so it is found once recipes finish loading
  // (e.g. after a page refresh directly on /recipes/:id/edit).
  const recipe = recipes.find((r: DocumentData) => r.id === id);

  if (isLoading) {
    return <Loader />;
  }

  if (!recipe) {
    return <h1 className="p-4">Recipe not found</h1>;
  }

  if (recipe.userId !== currentUser) {
    return <h1 className="p-4">You are not allowed to edit this recipe</h1>;
  }

  // Older recipes may be missing some fields; fill them with defaults.
  const initialValues: RecipeFields = {
    title: recipe.title ?? emptyRecipe.title,
    ingredients: recipe.ingredients ?? emptyRecipe.ingredients,
    directions: recipe.directions ?? emptyRecipe.directions,
    difficultyRating: recipe.difficultyRating ?? emptyRecipe.difficultyRating,
    foodCategory: recipe.foodCategory ?? emptyRecipe.foodCategory,
    prepTime: recipe.prepTime ?? emptyRecipe.prepTime,
    cookTime: recipe.cookTime ?? emptyRecipe.cookTime,
    makeRecipePublic: recipe.makeRecipePublic ?? emptyRecipe.makeRecipePublic,
  };

  const handleSubmit = async (updates: RecipeFields) => {
    await updateDoc(doc(db, "recipes", recipe.id), { ...updates });

    // Keep the layout's copy in sync so Single/Personal/Public show the edit.
    setRecipes((prev: DocumentData[]) =>
      prev.map((r) => (r.id === recipe.id ? { ...r, ...updates } : r)),
    );

    navigate(`/recipes/${recipe.id}`);
  };

  return (
    <RecipeForm
      // key resets the form's draft state if the user switches recipes
      key={recipe.id}
      initialValues={initialValues}
      submitLabel="update recipe"
      onSubmit={handleSubmit}
      onCancel={() => navigate(`/recipes/${recipe.id}`)}
    />
  );
};

export default Edit;
