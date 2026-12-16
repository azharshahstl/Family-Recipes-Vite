import FooterPill from "./footer-pills/FooterPill";
import Ingredients from "./ingredients/Ingredients";
import { MdOutlineLocalGroceryStore } from "react-icons/md";
import { RxTimer } from "react-icons/rx";
import { SiLevelsdotfyi } from "react-icons/si";
import { LuCookingPot } from "react-icons/lu";
import { Link, useNavigate } from "react-router-dom";

interface CardProps {
  author?: string;
  cookTime: string;
  directions?: string;
  isEditing?: boolean;
  foodCategory: string;
  ingredients?: string[];
  ownsRecipe?: boolean;
  prepTime: string;
  rating: string;
  showFullInfo?: boolean;
  styles?: string;
  title: string;
  id?: string;
  imageSrc?: string;
  isDeleting?: boolean;
  onDelete?: () => void;
}

const CardContainer = (props: CardProps) => {
  const {
    author,
    cookTime,
    directions = "",
    foodCategory,
    id,
    imageSrc,
    ingredients = [],
    isDeleting = false,
    onDelete,
    ownsRecipe = false,
    prepTime,
    rating,
    showFullInfo = false,
    styles = "",
    title,
  } = props;

  const navigate = useNavigate();

  const handleEdit = () => {
    navigate(`/recipes/${id}/edit`);
  };

  return showFullInfo ? (
    <div className="m-6">
      <div
        tabIndex={-1}
        className={`sm:max-h[550px] flex max-h-[550px] min-h-[500px] w-auto flex-col justify-around overflow-y-auto rounded bg-[url(/paper.jpg)] px-6 py-4 shadow-lg shadow-gray-700 focus-visible:outline-amber-500 ${styles}`}
      >
        {ownsRecipe && (
          <div className="flex items-center justify-between">
            <div className="text-xl font-bold">{title}</div>
            <div className="flex gap-3.5 sm:gap-8">
              <button
                onClick={handleEdit}
                className="group rounded-full border-1 border-none text-[15px] focus-visible:outline-amber-500 sm:text-[20px]"
                type="button"
              >
                edit
                <span className="block h-0.5 max-w-0 bg-amber-600 transition-all duration-600 group-hover:max-w-full"></span>
              </button>
              <button
                onClick={onDelete}
                disabled={isDeleting || !onDelete}
                className="group rounded-full border-1 border-none text-[15px] focus-visible:outline-amber-500 disabled:opacity-50 sm:text-[20px]"
                type="button"
              >
                {isDeleting ? "deleting..." : "delete"}
                <span className="block h-0.5 max-w-0 bg-amber-600 transition-all duration-600 group-hover:max-w-full"></span>
              </button>
            </div>
          </div>
        )}
        {!ownsRecipe && (
          <div>
            <div className="text-xl font-bold">{title}</div>
          </div>
        )}
        {imageSrc && (
          <img
            src={imageSrc}
            alt={title}
            className="my-3 max-h-80 w-full shrink-0 rounded object-cover"
          />
        )}
        <Ingredients showFullInfo={showFullInfo} ingredients={ingredients} />
        <div>
          <p className="font-semibold text-amber-950">directions:</p>
          <p className="ml-2 text-base text-gray-950">
            {directions.length < 150
              ? directions
              : showFullInfo
                ? directions
                : directions.substring(0, 100) + "..."}
          </p>
        </div>
        <div>
          <FooterPill value={rating}>
            <SiLevelsdotfyi style={{ display: "inline" }} />
          </FooterPill>
          <FooterPill value={foodCategory}>
            <MdOutlineLocalGroceryStore style={{ display: "inline" }} />
          </FooterPill>
          <FooterPill value={prepTime}>
            <RxTimer style={{ display: "inline" }} />
          </FooterPill>
          <FooterPill value={cookTime}>
            <LuCookingPot style={{ display: "inline" }} />
          </FooterPill>
        </div>
        {author && (
          <footer className="text-end text-xs">created by: {author}</footer>
        )}
      </div>
    </div>
  ) : (
    <div className="m-6">
      <Link to={`/recipes/${id}`}>
        <div
          tabIndex={0}
          className={`sm:max-h[550px] flex max-h-[550px] min-h-[500px] w-auto flex-col justify-around overflow-y-auto rounded bg-[url(/paper.jpg)] px-6 py-4 shadow-lg shadow-gray-700 focus-visible:outline-amber-500 sm:w-[625px] ${styles}`}
        >
          <div>
            <div className="text-xl font-bold">{title}</div>
          </div>
          {imageSrc && (
            <img
              src={imageSrc}
              alt={title}
              loading="lazy"
              className="my-2 h-40 w-full shrink-0 rounded object-cover"
            />
          )}

          <Ingredients showFullInfo={showFullInfo} ingredients={ingredients} />
          <div>
            <p className="font-semibold text-amber-950">directions:</p>
            <p className="ml-2 text-base text-gray-950">
              {directions.length < 150
                ? directions
                : showFullInfo
                  ? directions
                  : directions.substring(0, 100) + "..."}
            </p>
          </div>

          <div>
            <FooterPill value={rating}>
              <SiLevelsdotfyi style={{ display: "inline" }} />
            </FooterPill>
            <FooterPill value={foodCategory}>
              <MdOutlineLocalGroceryStore style={{ display: "inline" }} />
            </FooterPill>
            <FooterPill value={prepTime}>
              <RxTimer style={{ display: "inline" }} />
            </FooterPill>
            <FooterPill value={cookTime}>
              <LuCookingPot style={{ display: "inline" }} />
            </FooterPill>
          </div>
          {author && (
            <footer className="text-center text-xs sm:text-end">
              created by: {author}
            </footer>
          )}
        </div>
      </Link>
    </div>
  );
};

export default CardContainer;
