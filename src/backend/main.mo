import Time "mo:core/Time";
import Text "mo:core/Text";

actor {
  type Countdown = {
    targetTime : Time.Time;
    eventLabel : Text;
  };

  stable var currentCountdown : ?Countdown = null;

  public shared ({ caller }) func setCountdown(targetTime : Time.Time, eventLabel : Text) : async () {
    currentCountdown := ?{
      targetTime;
      eventLabel;
    };
  };

  public shared ({ caller }) func clearCountdown() : async () {
    currentCountdown := null;
  };

  public query ({ caller }) func getCountdown() : async ?Countdown {
    currentCountdown;
  };
};
