import RecipeList from "../RecipeList.tsx";

const Public = () => (
  <RecipeList
    include={(recipe) => recipe.makeRecipePublic === true}
    emptyMessage="No one has shared a public recipe yet."
  />
);

export default Public;
