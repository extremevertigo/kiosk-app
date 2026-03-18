import styled from "styled-components";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export const SearchBar = ({ value, onChange }: Props) => {
  return (
    <SearchWrap role="search" aria-label="Site-wide search">
      <Input
        type="search"
        placeholder="Search the site"
        aria-label="Search the site"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </SearchWrap>
  );
};
const SearchWrap = styled.div`
  width: 100%;
`;

const Input = styled.input`
  width: 100%;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.md};
  background: #ffffff;
  color: #111827;
  padding: 0.95rem 1rem;
`;