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

interface ResetPasswordEmailProps {
  email: string;
  resetLink: string;
}

export const ResetPasswordEmail = ({
  email,resetLink
}: ResetPasswordEmailProps) => (
  <Html>
    <Head />
    <Tailwind config={tailwindConfig}>
      <Body className="bg-white font-cbd">
        <Preview>
          You're receving this email because you requested a password reset for your Cutting Board Designer account
        </Preview>
        <LogoHeader/>
        <Container className="mx-auto py-5 pb-12">
          <Text className="text-[16px] leading-[26px]">
            Hi {email},
          </Text>
          <Text className="text-[16px] leading-[26px]">
            We recently received a request to reset your account password. Click the button below and we'll help you quickly and easily get back to designing and planning your cutting board projects.
          </Text>
          <Section className="text-center flex flex-col items-center">
            <Button
              className="bg-[#000000] rounded-[8px] text-white text-base no-underline text-center block p-4 w-80"
              href={resetLink}
            >
              Reset Your Password
            </Button>
          </Section>
          <Text className="text-[16px] leading-[26px]">
            If you do not need to reset your password, you can safely ignore this email.
            <br/>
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

ResetPasswordEmail.PreviewProps = {
  email: '{{ .Email }}',
  resetLink: '{{ .ConfirmationURL }}'
} as ResetPasswordEmailProps;

export default ResetPasswordEmail;