import {
  Body,
  Button,
  Container,
  Head,
  Hr,
  Html,
  Preview,
  Section,
  Tailwind,
  Text,
} from '@react-email/components';
import tailwindConfig from '../tailwind.config';
import LogoHeader from '../components/LogoHeader';

interface ConfirmSignUpEmailProps {
  email: string;
  confirmationLink: string;
}

export const ConfirmSignUpEmail = ({
  email,confirmationLink
}: ConfirmSignUpEmailProps) => (
  <Html>
    <Head />
    <Tailwind config={tailwindConfig}>
      <Body className="bg-white font-cbd">
        <Preview>
          You're receving this email because you just signed up for Cutting Board Designer
        </Preview>
        <LogoHeader/>
        <Container className="mx-auto py-5 pb-12">
          <Text className="text-[16px] leading-[26px]">
            Welcome to Cutting Board Designer, {email},
          </Text>
          <Text className="text-[16px] leading-[26px]">
            You're receving this email because you just signed up for a Cutting Board Designer account.
            <br/><br/>
            Confirm your email address by clicking the button below:
          </Text>
          <Section className="text-center flex flex-col items-center">
            <Button
              className="bg-[#000000] rounded-[8px] text-white text-base no-underline text-center block p-4 w-80"
              href={confirmationLink}
            >
              Get started
            </Button>
          </Section>
          <Text className="text-[16px] leading-[26px]">
            Thanks,
            <br />
            Ryan
          </Text>
          <Hr className="border-[#cccccc] my-5" />
        </Container>
      </Body>
    </Tailwind>
  </Html>
);

ConfirmSignUpEmail.PreviewProps = {
  email: '{{ .Email }}',
  confirmationLink: '{{ .ConfirmationURL }}'
} as ConfirmSignUpEmailProps;

export default ConfirmSignUpEmail;