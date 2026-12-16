import { useNavigate, useOutletContext } from "react-router-dom";
import { addDoc, collection, DocumentData } from "firebase/firestore";
import { auth, db } from "../../config/firebase";
import { RecipesContext } from "../Layouts/RecipeLayout";
import Loader from "../loader/Loader";
import RecipeForm from "./RecipeForm";
import { emptyRecipe, RecipeFields } from "./recipeFields";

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

  const handleSubmit = async (values: RecipeFields) => {
    const newRecipe = {
      ...values,
      userId: currentUser,
      authorName: getAuthorName(),
    };

    const docRef = await addDoc(collection(db, "recipes"), newRecipe);

    setRecipes((prev: DocumentData[]) => [
      ...prev,
      { ...newRecipe, id: docRef.id },
    ]);

    navigate(`/recipes/${docRef.id}`);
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
