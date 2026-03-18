import styled from "styled-components";
import { EditableText } from "../components/EditableText";

export const DetailPage = () => {
  return (
    <Page>
      <EditableText id="detail.title" as="h1" />
      <EditableText id="detail.body" as="p" multiline />
    </Page>
  );
};

const Page = styled.main`
  padding: 1.25rem;
  max-width: 900px;
  margin: 0 auto;
`;