import { useNavigate, useOutletContext, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import CardContainer from "./card-container/CardContainer";
import { RecipesContext } from "../Layouts/RecipeLayout";
import { doc, DocumentData, getDoc, writeBatch } from "firebase/firestore";
import { db } from "../../config/firebase";
import Loader from "../loader/Loader";
import { RECIPE_IMAGES_COLLECTION } from "./recipeFields";

const Single = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fullImage, setFullImage] = useState<{
    recipeId: string;
    src: string;
  } | null>(null);

  const { recipes, setRecipes, isLoading, currentUser } =
    useOutletContext<RecipesContext>();

  const recipe = recipes.find((recipe: DocumentData) => recipe.id === id);
  const recipeId: string | undefined = recipe?.id;
  const thumbnail: string | undefined = recipe?.thumbnail;

  // Load the large photo only on this page. Until it arrives (or if it fails)
  // the small thumbnail is shown instead.
  useEffect(() => {
    if (!recipeId || !thumbnail) return;

    let cancelled = false;
    getDoc(doc(db, RECIPE_IMAGES_COLLECTION, recipeId))
      .then((snap) => {
        const src = snap.data()?.image;
        if (!cancelled && typeof src === "string") {
          setFullImage({ recipeId, src });
        }
      })
      .catch((err) => console.error(err));

    return () => {
      cancelled = true;
    };
  }, [recipeId, thumbnail]);

  if (isLoading) {
    return <Loader />;
  }

  if (!recipe) {
    return <h1 className="p-4">Recipe not found</h1>;
  }

  const ownsRecipe = recipe.userId === currentUser;
  const imageSrc =
    thumbnail && fullImage && fullImage.recipeId === recipe.id
      ? fullImage.src
      : thumbnail;

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${recipe.title}"? This cannot be undone.`)) {
      return;
    }

    setIsDeleting(true);
    setError(null);

    try {
      // Delete the recipe and its photo together.
      const batch = writeBatch(db);
      batch.delete(doc(db, RECIPE_IMAGES_COLLECTION, recipe.id));
      batch.delete(doc(db, "recipes", recipe.id));
      await batch.commit();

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
        imageSrc={imageSrc}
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
