package Koha::Plugin::HKS3::FrameworkEditor::Controller;

use Mojo::Base 'Mojolicious::Controller';

use Koha::BiblioFrameworks;
use Koha::Database;
use Mojo::JSON qw(decode_json encode_json);

sub get_frameworks {
    my $c = shift->openapi->valid_input or return;

    my $frameworks = Koha::BiblioFrameworks->search( {}, { order_by => ['frameworktext'] } )->unblessed;

    return $c->render(
        status => 200,
        openapi => $frameworks
    );
}

sub get_tags {
    my $c = shift->openapi->valid_input or return;

    my $schema = Koha::Database->new->schema;
    my %tags = map {
        ($_->tagfield, $_->liblibrarian)
    } $schema->resultset('MarcTagStructure')->search(
        {},
        {
            select => [qw/tagfield liblibrarian/],
            group_by => [qw/tagfield liblibrarian/],
        }
    )->all;
    
    return $c->render(
        status => 200,
        openapi => \%tags,
    );
}

1;
