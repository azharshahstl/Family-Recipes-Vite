export interface RecipeFields {
  title: string;
  ingredients: string[];
  directions: string;
  difficultyRating: string;
  foodCategory: string;
  prepTime: string;
  cookTime: string;
  makeRecipePublic: boolean;
}

export const emptyRecipe: RecipeFields = {
  title: "",
  ingredients: [],
  directions: "",
  difficultyRating: "",
  foodCategory: "",
  prepTime: "",
  cookTime: "",
  makeRecipePublic: false,
};
