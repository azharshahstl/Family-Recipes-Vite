import { useOutletContext, useParams, useNavigate } from "react-router-dom";
import { RecipesContext } from "../Layouts/RecipeLayout";
import { deleteField, doc, DocumentData, writeBatch } from "firebase/firestore";
import { db } from "../../config/firebase";
import Loader from "../loader/Loader";
import RecipeForm from "./RecipeForm";
import {
  emptyRecipe,
  ImageChange,
  RECIPE_IMAGES_COLLECTION,
  RecipeFields,
} from "./recipeFields";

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

  const handleSubmit = async (updates: RecipeFields, image: ImageChange) => {
    const recipeRef = doc(db, "recipes", recipe.id);
    const imageRef = doc(db, RECIPE_IMAGES_COLLECTION, recipe.id);

    // Recipe and photo are saved together so they can't get out of sync.
    const batch = writeBatch(db);
    if (image.type === "set") {
      batch.update(recipeRef, { ...updates, thumbnail: image.thumbnail });
      batch.set(imageRef, { image: image.full });
    } else if (image.type === "remove") {
      batch.update(recipeRef, { ...updates, thumbnail: deleteField() });
      batch.delete(imageRef);
    } else {
      batch.update(recipeRef, { ...updates });
    }
    await batch.commit();

    // Keep the layout's copy in sync so Single/Personal/Public show the edit.
    setRecipes((prev: DocumentData[]) =>
      prev.map((r) => {
        if (r.id !== recipe.id) return r;
        const updated: DocumentData = { ...r, ...updates };
        if (image.type === "set") updated.thumbnail = image.thumbnail;
        if (image.type === "remove") delete updated.thumbnail;
        return updated;
      }),
    );

    navigate(`/recipes/${recipe.id}`);
  };

  return (
    <RecipeForm
      // key resets the form's draft state if the user switches recipes
      key={recipe.id}
      initialValues={initialValues}
      initialThumbnail={recipe.thumbnail}
      submitLabel="update recipe"
      onSubmit={handleSubmit}
      onCancel={() => navigate(`/recipes/${recipe.id}`)}
    />
  );
};

export default Edit;
