import { useNavigate, useOutletContext } from "react-router-dom";
import { collection, doc, DocumentData, writeBatch } from "firebase/firestore";
import { auth, db } from "../../config/firebase";
import { RecipesContext } from "../Layouts/RecipeLayout";
import Loader from "../loader/Loader";
import RecipeForm from "./RecipeForm";
import {
  emptyRecipe,
  ImageChange,
  RECIPE_IMAGES_COLLECTION,
  RecipeFields,
} from "./recipeFields";

// Shown as "created by" on recipe cards.
const getAuthorName = () => {
  const user = auth.currentUser;
  if (user?.displayName) return user.displayName;
  const email = user?.email ?? "";
  return email.includes("@") ? email.substring(0, email.indexOf("@")) : email;
};

const New = () => {
  const { isLoading, currentUser, setRecipes } =
    useOutletContext<RecipesContext>();
  const navigate = useNavigate();

  if (isLoading || !currentUser) {
    return <Loader />;
  }

  const handleSubmit = async (values: RecipeFields, image: ImageChange) => {
    // Pick the id up front so the recipe and its photo share it.
    const recipeRef = doc(collection(db, "recipes"));

    const newRecipe: DocumentData = {
      ...values,
      userId: currentUser,
      authorName: getAuthorName(),
    };

    // Saving both in one batch means a recipe is never left half-saved.
    const batch = writeBatch(db);
    if (image.type === "set") {
      newRecipe.thumbnail = image.thumbnail;
      batch.set(doc(db, RECIPE_IMAGES_COLLECTION, recipeRef.id), {
        image: image.full,
      });
    }
    batch.set(recipeRef, newRecipe);
    await batch.commit();

    setRecipes((prev: DocumentData[]) => [
      ...prev,
      { ...newRecipe, id: recipeRef.id },
    ]);

    navigate(`/recipes/${recipeRef.id}`);
  };

  return (
    <RecipeForm
      initialValues={emptyRecipe}
      submitLabel="create recipe"
      onSubmit={handleSubmit}
      onCancel={() => navigate("/recipes/private")}
    />
  );
};

export default New;
