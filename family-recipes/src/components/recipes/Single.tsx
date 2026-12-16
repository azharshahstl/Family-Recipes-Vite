import { useNavigate, useOutletContext, useParams } from "react-router-dom";
import { useState } from "react";
import CardContainer from "./card-container/CardContainer";
import { RecipesContext } from "../Layouts/RecipeLayout";
import { deleteDoc, doc, DocumentData } from "firebase/firestore";
import { db } from "../../config/firebase";
import Loader from "../loader/Loader";

const Single = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { recipes, setRecipes, isLoading, currentUser } =
    useOutletContext<RecipesContext>();

  const recipe = recipes.find((recipe: DocumentData) => recipe.id === id);

  if (isLoading) {
    return <Loader />;
  }

  if (!recipe) {
    return <h1 className="p-4">Recipe not found</h1>;
  }

  const ownsRecipe = recipe.userId === currentUser;

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${recipe.title}"? This cannot be undone.`)) {
      return;
    }

    setIsDeleting(true);
    setError(null);

    try {
      await deleteDoc(doc(db, "recipes", recipe.id));
      setRecipes((prev: DocumentData[]) =>
        prev.filter((r) => r.id !== recipe.id),
      );
      navigate("/recipes/private");
    } catch (err) {
      console.error(err);
      setError("Could not delete the recipe. Please try again.");
      setIsDeleting(false);
    }
  };

  return (
    <main className="h-dvh p-4">
      {error && (
        <p role="alert" className="mx-6 text-red-700">
          {error}
        </p>
      )}
      <CardContainer
        author={recipe.authorName}
        cookTime={recipe.cookTime}
        directions={recipe.directions}
        id={recipe.id}
        ingredients={recipe.ingredients}
        foodCategory={recipe.foodCategory}
        isDeleting={isDeleting}
        onDelete={ownsRecipe ? handleDelete : undefined}
        ownsRecipe={ownsRecipe}
        prepTime={recipe.prepTime}
        rating={recipe.difficultyRating}
        showFullInfo={true}
        styles={"w-full"}
        title={recipe.title}
      />
    </main>
  );
};

export default Single;
