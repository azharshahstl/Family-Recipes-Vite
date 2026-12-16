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

// What the form wants done with the recipe's photo when it is saved.
export type ImageChange =
  | { type: "unchanged" }
  | { type: "remove" }
  | { type: "set"; thumbnail: string; full: string };

// Large photos live in their own collection, keyed by recipe id, so list
// pages (which load every recipe) only download the small thumbnail.
export const RECIPE_IMAGES_COLLECTION = "recipeImages";
