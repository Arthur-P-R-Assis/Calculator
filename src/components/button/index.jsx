import { ButtonContainer } from './styles';

const Button = ({ label, children, ...props }) => {
  return (
    <ButtonContainer type="button" {...props}>
      {children ?? label}
    </ButtonContainer>
  );
};
export default Button;
