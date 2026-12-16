import { DocumentData } from "firebase/firestore";
import { useOutletContext } from "react-router-dom";
import Loader from "../loader/Loader";
import CardContainer from "./card-container/CardContainer";
import { RecipesContext } from "../Layouts/RecipeLayout";

interface RecipeListProps {
  // Which of the loaded recipes this page shows.
  include: (recipe: DocumentData, currentUser: string) => boolean;
  emptyMessage: string;
}

// Shared by the Private and Public pages: filters the loaded recipes,
// applies the search box, and renders a card for each.
const RecipeList = ({ include, emptyMessage }: RecipeListProps) => {
  const { currentUser, isLoading, recipes, searchParams, isSearching } =
    useOutletContext<RecipesContext>();

  if (isLoading) {
    return <Loader />;
  }

  const visibleRecipes = recipes.filter(
    (recipe: DocumentData) =>
      include(recipe, currentUser) &&
      (!isSearching ||
        (recipe.title ?? "").toLowerCase().includes(searchParams)),
  );

  return (
    <main className="flex flex-wrap items-center justify-center bg-gray-200 p-4">
      {visibleRecipes.length === 0 ? (
        <p className="mt-8 text-center text-gray-700">
          {isSearching ? "No recipes match your search." : emptyMessage}
        </p>
      ) : (
        visibleRecipes.map((recipe: DocumentData) => (
          <CardContainer
            author={recipe.authorName}
            cookTime={recipe.cookTime}
            directions={recipe.directions}
            id={recipe.id}
            imageSrc={recipe.thumbnail}
            ingredients={recipe.ingredients}
            key={recipe.id}
            foodCategory={recipe.foodCategory}
            ownsRecipe={recipe.userId === currentUser}
            prepTime={recipe.prepTime}
            rating={recipe.difficultyRating}
            styles={"sm:hover:animate-pulse"}
            title={recipe.title}
          />
        ))
      )}
    </main>
  );
};

export default RecipeList;
