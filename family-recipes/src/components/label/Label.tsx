interface LabelProps {
  htmlFor: string;
  name: string;
}

const Label = ({ htmlFor, name }: LabelProps) => {
  return <label htmlFor={htmlFor}>{name}</label>;
};

export default Label;
