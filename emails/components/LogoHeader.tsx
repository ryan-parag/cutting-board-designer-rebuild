import { Column, Container, Img, Row, Section } from "@react-email/components";

const baseUrl = process.env.ASSET_URL
  ? `https://${process.env.ASSET_URL}`
  : '/static';

const LogoHeader = () => {
  return(
    <Container>
      <Section className="flex items-center justify-center px-3 py-4">
        <Row>
          <Column className="pr-2">
            <Img
              src={`${baseUrl}/logo.png`}
              width="32"
              height="32"
              alt="Cutting Board Designer"
            />
          </Column>
          <Column>
            <span className="font-extrabold text-lg">Cutting Board Designer</span>
          </Column>
        </Row>
      </Section>
    </Container>
  )
}

export default LogoHeader;