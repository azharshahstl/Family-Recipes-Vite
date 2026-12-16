import RecipeList from "../RecipeList.tsx";

const Personal = () => (
  <RecipeList
    include={(recipe, currentUser) => recipe.userId === currentUser}
    emptyMessage="You haven't created any recipes yet."
  />
);

export default Personal;
